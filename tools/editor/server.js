#!/usr/bin/env node

const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn, spawnSync } = require("child_process");

const repoRoot = path.resolve(__dirname, "..", "..");
const staticRoot = path.join(__dirname, "static");
const projectRoot = path.join(repoRoot, "codex-face");
const templateDesignPath = path.join(projectRoot, "design", "face-design.json");
const templateGeneratedPath = path.join(projectRoot, "source", "FaceDesign.mc");
const templateEnumMappingsPath = path.join(projectRoot, "design", "enum-mappings.json");
const templateDrawablesRoot = path.join(projectRoot, "resources", "drawables");
const localRoot = path.join(projectRoot, "local");
const localDesignPath = path.join(localRoot, "design", "face-design.json");
const localGeneratedPath = path.join(localRoot, "source", "FaceDesign.mc");
const localEnumMappingsPath = path.join(localRoot, "design", "enum-mappings.json");
const localSnapshotsRoot = path.join(localRoot, "snapshots");
const localDrawablesRoot = path.join(localRoot, "resources", "drawables");
const previewsRoot = path.join(projectRoot, "previews");
const codexLogsRoot = path.join(projectRoot, "logs", "codex-jobs");
const compilerPath = path.join(repoRoot, "tools", "design", "compile-design.js");
const buildScriptPath = path.join(projectRoot, "scripts", "build.ps1");
const installScriptPath = path.join(projectRoot, "scripts", "install-to-garmin.ps1");
const port = Number(process.env.PORT || process.argv[2] || 5177);
const codexCommand = process.env.CODEX_CLI || "codex";
const codexJobs = new Map();
const installJobs = new Map();
const MAX_CODEX_OUTPUT = 240000;
const MAX_INSTALL_OUTPUT = 160000;
const MAX_ASSET_BYTES = 1024 * 1024;
const DRAWABLE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".svg"]);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml; charset=utf-8"
};

function send(res, status, body, contentType = "application/json; charset=utf-8") {
  const payload = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
  res.writeHead(status, {
    "Content-Type": contentType,
    "Content-Length": payload.length,
    "Cache-Control": "no-store"
  });
  res.end(payload);
}

function sendJson(res, status, body) {
  send(res, status, JSON.stringify(body, null, 2));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function isWithin(root, target) {
  const relative = path.relative(path.resolve(root), path.resolve(target));
  return relative === "" || (!!relative && !relative.startsWith("..") && !path.isAbsolute(relative));
}

function isSamePath(left, right) {
  const leftPath = path.resolve(left);
  const rightPath = path.resolve(right);
  return process.platform === "win32"
    ? leftPath.toLowerCase() === rightPath.toLowerCase()
    : leftPath === rightPath;
}

function safeFile(root, requestPath) {
  const resolved = path.resolve(root, requestPath.replace(/^\/+/, ""));
  if (!isWithin(root, resolved)) {
    return null;
  }
  return resolved;
}

function parseXmlAttrs(rawAttrs) {
  const attrs = {};
  rawAttrs.replace(/([A-Za-z_:][\w:.-]*)\s*=\s*"([^"]*)"/g, (_match, key, value) => {
    attrs[key] = value;
    return "";
  });
  return attrs;
}

function drawableEntries(root) {
  const drawablesXml = path.join(root, "drawables.xml");
  const entries = [];
  if (!fs.existsSync(drawablesXml)) {
    return entries;
  }

  const xml = fs.readFileSync(drawablesXml, "utf8");
  for (const match of xml.matchAll(/<bitmap\b([^>]*)\/?>/gi)) {
    const attrs = parseXmlAttrs(match[1] || "");
    if (attrs.id && attrs.filename) {
      entries.push({ ...attrs });
    }
  }
  return entries;
}

function drawableResourceIds(root) {
  const resourceIds = new Map();
  for (const entry of drawableEntries(root)) {
    resourceIds.set(entry.filename, entry.id);
  }
  return resourceIds;
}

function listAssets() {
  const assets = new Map();

  for (const { root, source } of [
    { root: templateDrawablesRoot, source: "template" },
    { root: localDrawablesRoot, source: "local" }
  ]) {
    if (!fs.existsSync(root)) {
      continue;
    }
    const resourceIds = drawableResourceIds(root);
    for (const name of fs.readdirSync(root)) {
      if (!/\.(png|jpg|jpeg|svg)$/i.test(name)) {
        continue;
      }
      const existing = assets.get(name);
      assets.set(name, {
        filename: name,
        resourceId: resourceIds.get(name) || existing?.resourceId || null,
        source,
        url: `/drawables/${encodeURIComponent(name)}`
      });
    }
  }

  return [...assets.values()]
    .sort((a, b) => a.filename.localeCompare(b.filename));
}

function xmlAttribute(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function writeLocalDrawableEntries(entries) {
  fs.mkdirSync(localDrawablesRoot, { recursive: true });
  const lines = [
    '<drawables xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="https://developer.garmin.com/downloads/connect-iq/resources.xsd">'
  ];
  for (const entry of entries) {
    const attrs = { ...entry };
    const attrText = Object.entries(attrs)
      .filter(([, value]) => value !== undefined && value !== null && value !== "")
      .map(([key, value]) => `${key}="${xmlAttribute(value)}"`)
      .join(" ");
    lines.push(`    <bitmap ${attrText} />`);
  }
  lines.push("</drawables>");
  fs.writeFileSync(path.join(localDrawablesRoot, "drawables.xml"), `${lines.join("\n")}\n`, "utf8");
}

function safeDrawableFilename(rawName) {
  const ext = path.extname(String(rawName || "")).toLowerCase();
  if (!DRAWABLE_EXTENSIONS.has(ext)) {
    throw new Error("Icon file must be PNG, JPG, or SVG.");
  }
  const stem = path.basename(String(rawName || "icon"), ext)
    .replace(/[^A-Za-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[.-]+/, "")
    .slice(0, 70) || "icon";
  const filename = `${stem}${ext}`;
  if (filename.toLowerCase() === "drawables.xml") {
    throw new Error("drawables.xml cannot be uploaded as an icon.");
  }
  return filename;
}

function pascalCase(value) {
  return String(value || "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
    .join("");
}

function existingDrawableEntries() {
  return [
    ...drawableEntries(templateDrawablesRoot).map((entry) => ({ ...entry, source: "template" })),
    ...drawableEntries(localDrawablesRoot).map((entry) => ({ ...entry, source: "local" }))
  ];
}

function uniqueResourceId(filename, requestedResourceId) {
  const requested = String(requestedResourceId || "").trim();
  if (requested) {
    validateIdentifier(requested, "resource id");
    const conflicting = existingDrawableEntries().find((entry) => entry.id === requested && entry.filename !== filename);
    if (conflicting) {
      throw new Error(`Resource id ${requested} is already used by ${conflicting.filename}.`);
    }
    return requested;
  }

  const base = `Icon${pascalCase(path.basename(filename, path.extname(filename))) || "Custom"}`;
  const used = new Set(existingDrawableEntries()
    .filter((entry) => entry.filename !== filename)
    .map((entry) => entry.id));
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate)) {
    candidate = `${base}${suffix}`;
    suffix += 1;
  }
  validateIdentifier(candidate, "resource id");
  return candidate;
}

function decodeAssetDataUrl(dataUrl, filename) {
  const match = /^data:([^;,]+);base64,(.+)$/i.exec(String(dataUrl || ""));
  if (!match) {
    throw new Error("Icon upload must be a base64 data URL.");
  }
  const mime = match[1].toLowerCase();
  const ext = path.extname(filename).toLowerCase();
  const valid = (ext === ".svg" && mime === "image/svg+xml")
    || (ext === ".png" && mime === "image/png")
    || ((ext === ".jpg" || ext === ".jpeg") && mime === "image/jpeg");
  if (!valid) {
    throw new Error("Icon file extension does not match the uploaded image type.");
  }
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0) {
    throw new Error("Icon upload is empty.");
  }
  if (buffer.length > MAX_ASSET_BYTES) {
    throw new Error("Icon upload is too large. Use a file up to 1 MB.");
  }
  return buffer;
}

function saveLocalAsset({ filename, resourceId, dataUrl }) {
  const safeFilename = safeDrawableFilename(filename);
  const finalResourceId = uniqueResourceId(safeFilename, resourceId);
  const buffer = decodeAssetDataUrl(dataUrl, safeFilename);
  fs.mkdirSync(localDrawablesRoot, { recursive: true });
  const outPath = path.join(localDrawablesRoot, safeFilename);
  if (!isWithin(localDrawablesRoot, outPath)) {
    throw new Error("Invalid icon filename.");
  }
  fs.writeFileSync(outPath, buffer);

  const localEntries = drawableEntries(localDrawablesRoot).filter((entry) => entry.filename !== safeFilename && entry.id !== finalResourceId);
  localEntries.push({
    id: finalResourceId,
    filename: safeFilename,
    dithering: "none"
  });
  localEntries.sort((a, b) => a.id.localeCompare(b.id));
  writeLocalDrawableEntries(localEntries);

  return {
    filename: safeFilename,
    resourceId: finalResourceId,
    url: `/drawables/${encodeURIComponent(safeFilename)}`
  };
}

function activeUsesLocalCustomization() {
  return fs.existsSync(localDesignPath) || fs.existsSync(localEnumMappingsPath) || fs.existsSync(localDrawablesRoot);
}

function activeDesignPath() {
  return fs.existsSync(localDesignPath) ? localDesignPath : templateDesignPath;
}

function activeGeneratedPath() {
  return activeUsesLocalCustomization() ? localGeneratedPath : templateGeneratedPath;
}

function readActiveDesign() {
  return JSON.parse(fs.readFileSync(activeDesignPath(), "utf8"));
}

function writeLocalDesign(design) {
  fs.mkdirSync(path.dirname(localDesignPath), { recursive: true });
  fs.writeFileSync(localDesignPath, `${JSON.stringify(design, null, 2)}\n`, "utf8");
}

function activeEnumMappingsPath() {
  return fs.existsSync(localEnumMappingsPath) ? localEnumMappingsPath : templateEnumMappingsPath;
}

function readActiveEnumMappings() {
  return JSON.parse(fs.readFileSync(activeEnumMappingsPath(), "utf8"));
}

function writeLocalEnumMappings(enumMappings) {
  fs.mkdirSync(path.dirname(localEnumMappingsPath), { recursive: true });
  fs.writeFileSync(localEnumMappingsPath, `${JSON.stringify(enumMappings, null, 2)}\n`, "utf8");
}

function validateIdentifier(value, label) {
  if (!/^[A-Za-z_]\w*$/.test(String(value || ""))) {
    throw new Error(`${label} must be a valid identifier.`);
  }
}

function validateEnumMappings(enumMappings) {
  if (!enumMappings || typeof enumMappings !== "object" || Array.isArray(enumMappings)) {
    throw new Error("Enum mappings must be an object.");
  }
  const iconResources = enumMappings.iconResources || {};
  for (const [iconKey, resourceId] of Object.entries(iconResources)) {
    validateIdentifier(iconKey, `icon resource key ${iconKey}`);
    validateIdentifier(resourceId, `resource id for ${iconKey}`);
  }
  if (!Array.isArray(enumMappings.enums)) {
    throw new Error("Enum mappings must include an enums array.");
  }
  for (const enumMap of enumMappings.enums) {
    validateIdentifier(enumMap.id, "enum id");
    validateIdentifier(enumMap.functionName, `functionName for ${enumMap.id}`);
    if (enumMap.iconFunctionName) {
      validateIdentifier(enumMap.iconFunctionName, `iconFunctionName for ${enumMap.id}`);
    }
    if (enumMap.resourceFunctionName) {
      validateIdentifier(enumMap.resourceFunctionName, `resourceFunctionName for ${enumMap.id}`);
    }
    if (!Array.isArray(enumMap.sources) || enumMap.sources.length === 0) {
      throw new Error(`${enumMap.id} must include sources.`);
    }
    if (!Array.isArray(enumMap.entries) || enumMap.entries.length === 0) {
      throw new Error(`${enumMap.id} must include entries.`);
    }
    for (const entry of enumMap.entries) {
      if (!Array.isArray(entry.values) || entry.values.length === 0) {
        throw new Error(`${enumMap.id} has an entry without values.`);
      }
      if (typeof entry.label !== "string") {
        throw new Error(`${enumMap.id} has an entry without a string label.`);
      }
      if (entry.icon && !iconResources[entry.icon] && !entry.resourceId) {
        throw new Error(`${enumMap.id} uses unknown icon key: ${entry.icon}`);
      }
      if (entry.resourceId) {
        validateIdentifier(entry.resourceId, `resourceId for ${enumMap.id}`);
      }
    }
  }
  return enumMappings;
}

function compileDesign(designFile = activeDesignPath(), outFile = activeGeneratedPath()) {
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  return spawnSync(process.execPath, [compilerPath, "--design", designFile, "--out", outFile, "--enum-mappings", activeEnumMappingsPath()], {
    cwd: repoRoot,
    encoding: "utf8"
  });
}

function resolveCodexProjectFolder(value) {
  fs.mkdirSync(localRoot, { recursive: true });
  const raw = String(value || localRoot).trim() || localRoot;
  const resolved = path.resolve(path.isAbsolute(raw) ? raw : path.join(repoRoot, raw));
  if (!isSamePath(resolved, localRoot)) {
    throw new Error("Browser Codex is limited to codex-face/local so it cannot update Git-tracked template files.");
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    throw new Error("Project folder must be an existing directory.");
  }
  if (process.platform === "win32" && /["&|<>^%\r\n]/.test(resolved)) {
    throw new Error("Project folder contains characters that are unsafe for the Windows command shell.");
  }
  return resolved;
}

function activeCodexJob() {
  return [...codexJobs.values()].find((job) => job.status === "running") || null;
}

function activeInstallJob() {
  return [...installJobs.values()].find((job) => job.status === "running") || null;
}

function trimOutput(value) {
  if (value.length <= MAX_CODEX_OUTPUT) {
    return value;
  }
  return value.slice(value.length - MAX_CODEX_OUTPUT);
}

function trimInstallOutput(value) {
  if (value.length <= MAX_INSTALL_OUTPUT) {
    return value;
  }
  return value.slice(value.length - MAX_INSTALL_OUTPUT);
}

function appendJobOutput(job, key, chunk) {
  job[key] = trimOutput(`${job[key]}${chunk.toString()}`);
  job.updatedAt = new Date().toISOString();
}

function appendInstallOutput(job, chunk) {
  job.output = trimInstallOutput(`${job.output}${chunk.toString()}`);
  job.updatedAt = new Date().toISOString();
}

function publicJob(job) {
  return {
    id: job.id,
    status: job.status,
    projectFolder: job.projectFolder,
    command: job.command,
    startedAt: job.startedAt,
    updatedAt: job.updatedAt,
    endedAt: job.endedAt || null,
    exitCode: job.exitCode,
    signal: job.signal,
    stdout: job.stdout,
    stderr: job.stderr,
    error: job.error || "",
    logFile: job.logFile || "",
    logError: job.logError || ""
  };
}

function publicInstallJob(job) {
  return {
    id: job.id,
    status: job.status,
    phase: job.phase,
    device: job.device,
    startedAt: job.startedAt,
    updatedAt: job.updatedAt,
    endedAt: job.endedAt || null,
    exitCode: job.exitCode,
    signal: job.signal,
    output: job.output,
    error: job.error || "",
    designPath: relativeRepoPath(localDesignPath),
    generatedPath: relativeRepoPath(localGeneratedPath),
    prgPath: relativeRepoPath(path.join(projectRoot, "bin", "CodexFace.prg"))
  };
}

function safeLogTimestamp(value) {
  return String(value).replace(/[:.]/g, "-");
}

function relativeRepoPath(filePath) {
  return path.relative(repoRoot, filePath).split(path.sep).join("/");
}

function writeCodexLog(job, label, value = "") {
  if (!job.logStream || job.logStream.destroyed) {
    return;
  }
  job.logStream.write(`\n[${new Date().toISOString()} ${label}]\n`);
  if (Buffer.isBuffer(value)) {
    job.logStream.write(value);
  } else if (value) {
    job.logStream.write(String(value));
  }
  if (value && !String(value).endsWith("\n")) {
    job.logStream.write("\n");
  }
}

function openCodexJobLog(job, prompt) {
  fs.mkdirSync(codexLogsRoot, { recursive: true });
  const filename = `${safeLogTimestamp(job.startedAt)}-${job.id}.log`;
  job.logPath = path.join(codexLogsRoot, filename);
  job.logFile = relativeRepoPath(job.logPath);
  job.logStream = fs.createWriteStream(job.logPath, { flags: "w", encoding: "utf8" });
  job.logStream.on("error", (error) => {
    job.logError = error.message;
    job.logStream = null;
  });
  job.logStream.write([
    "Codex Face Run Codex log",
    `jobId: ${job.id}`,
    `startedAt: ${job.startedAt}`,
    `projectFolder: ${job.projectFolder}`,
    `command: ${job.command}`,
    "",
    "[prompt]",
    prompt.trim(),
    ""
  ].join("\n"));
}

function closeCodexJobLog(job) {
  if (!job.logStream || job.logStream.destroyed) {
    return;
  }
  const stream = job.logStream;
  job.logStream = null;
  stream.end([
    "",
    `[${new Date().toISOString()} summary]`,
    `status: ${job.status}`,
    `exitCode: ${job.exitCode}`,
    `signal: ${job.signal}`,
    `endedAt: ${job.endedAt || ""}`,
    ""
  ].join("\n"));
}

function shellQuote(value) {
  if (process.platform !== "win32") {
    return `'${String(value).replace(/'/g, "'\\''")}'`;
  }
  return `"${String(value).replace(/"/g, '""')}"`;
}

function windowsCmdArg(value) {
  const text = String(value);
  return /^[a-zA-Z0-9_./:\\-]+$/.test(text) ? text : shellQuote(text);
}

function codexCommandDisplay(projectFolder) {
  return `${codexCommand} --ask-for-approval never exec -C ${shellQuote(projectFolder)} --sandbox workspace-write -`;
}

function codexLocalGuard(prompt) {
  return [
    "Codex Face browser runner guard:",
    `- Treat ${relativeRepoPath(localRoot)} as the only writable workspace.`,
    `- Do not edit ${relativeRepoPath(templateDesignPath)}, ${relativeRepoPath(templateGeneratedPath)}, ${relativeRepoPath(templateEnumMappingsPath)}, or ${relativeRepoPath(templateDrawablesRoot)}.`,
    "- Write custom design JSON to design/face-design.json in this local workspace.",
    "- Write generated Monkey C to source/FaceDesign.mc in this local workspace.",
    "- Put custom bitmap/vector assets under resources/drawables/ in this local workspace.",
    "- Regenerate with: node ../../tools/design/compile-design.js --design design/face-design.json --out source/FaceDesign.mc",
    "",
    prompt.trim()
  ].join("\n");
}

function spawnCodex(args, options) {
  if (process.platform !== "win32") {
    return spawn(codexCommand, args, options);
  }

  const commandToken = /^[a-zA-Z0-9._-]+$/.test(codexCommand) ? codexCommand : shellQuote(codexCommand);
  const command = [commandToken, ...args.map(windowsCmdArg)].join(" ");
  return spawn(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", command], options);
}

function startCodexJob(projectFolder, prompt) {
  const active = activeCodexJob();
  if (active) {
    const error = new Error("A Codex job is already running.");
    error.statusCode = 409;
    throw error;
  }

  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const now = new Date().toISOString();
  const args = ["--ask-for-approval", "never", "exec", "-C", projectFolder, "--sandbox", "workspace-write", "-"];
  const job = {
    id,
    status: "running",
    projectFolder,
    command: codexCommandDisplay(projectFolder),
    startedAt: now,
    updatedAt: now,
    endedAt: null,
    exitCode: null,
    signal: null,
    stdout: "",
    stderr: "",
    error: "",
    logPath: "",
    logFile: "",
    logError: "",
    logStream: null,
    child: null
  };
  openCodexJobLog(job, prompt);

  const child = spawnCodex(args, {
    cwd: projectFolder,
    env: process.env,
    stdio: ["pipe", "pipe", "pipe"],
    windowsHide: true
  });
  job.child = child;
  codexJobs.set(id, job);

  child.stdout.on("data", (chunk) => {
    appendJobOutput(job, "stdout", chunk);
    writeCodexLog(job, "stdout", chunk);
  });
  child.stderr.on("data", (chunk) => {
    appendJobOutput(job, "stderr", chunk);
    writeCodexLog(job, "stderr", chunk);
  });
  child.stdin.on("error", (error) => {
    writeCodexLog(job, "stdin error", error.stack || error.message);
  });
  child.on("error", (error) => {
    job.status = "failed";
    job.error = error.message;
    job.updatedAt = new Date().toISOString();
    job.endedAt = job.updatedAt;
    writeCodexLog(job, "error", error.stack || error.message);
    closeCodexJobLog(job);
  });
  child.on("close", (code, signal) => {
    if (job.status === "cancelled") {
      job.exitCode = code;
      job.signal = signal;
      closeCodexJobLog(job);
      return;
    }
    job.status = code === 0 ? "completed" : "failed";
    job.exitCode = code;
    job.signal = signal;
    job.updatedAt = new Date().toISOString();
    job.endedAt = job.updatedAt;
    closeCodexJobLog(job);
  });
  child.stdin.end(`${prompt.trim()}\n`);

  return job;
}

function cancelCodexJob(job) {
  if (job.status !== "running") {
    return;
  }
  job.status = "cancelled";
  job.updatedAt = new Date().toISOString();
  job.endedAt = job.updatedAt;
  if (job.child?.pid) {
    if (process.platform === "win32") {
      spawnSync("taskkill", ["/PID", String(job.child.pid), "/T", "/F"], { encoding: "utf8" });
    } else {
      job.child.kill("SIGTERM");
    }
  }
}

function deviceIdFromDesign(design) {
  const value = String(design?.device?.id || "fenix847mm").trim();
  if (!/^[a-zA-Z0-9_]+$/.test(value)) {
    const error = new Error("Design device id contains unsupported characters.");
    error.statusCode = 400;
    throw error;
  }
  return value;
}

function powershellArgs(scriptPath, args) {
  return [
    "-NoLogo",
    "-NoProfile",
    "-ExecutionPolicy",
    "Bypass",
    "-File",
    scriptPath,
    ...args
  ];
}

function runPowerShellStep(job, phase, scriptPath, args, failedMessage) {
  return new Promise((resolve, reject) => {
    job.phase = phase;
    job.updatedAt = new Date().toISOString();
    appendInstallOutput(job, `\n[${phase}]\npowershell.exe ${powershellArgs(scriptPath, args).map(shellQuote).join(" ")}\n`);

    const child = spawn("powershell.exe", powershellArgs(scriptPath, args), {
      cwd: repoRoot,
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true
    });
    job.child = child;

    child.stdout.on("data", (chunk) => appendInstallOutput(job, chunk));
    child.stderr.on("data", (chunk) => appendInstallOutput(job, chunk));
    child.on("error", (error) => {
      job.child = null;
      reject(error);
    });
    child.on("close", (code, signal) => {
      job.child = null;
      job.exitCode = code;
      job.signal = signal;
      job.updatedAt = new Date().toISOString();
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(failedMessage));
      }
    });
  });
}

function startInstallJob(design) {
  const active = activeInstallJob();
  if (active) {
    const error = new Error("A watch install job is already running.");
    error.statusCode = 409;
    throw error;
  }

  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const now = new Date().toISOString();
  const device = deviceIdFromDesign(design);
  const job = {
    id,
    status: "running",
    phase: "saving",
    device,
    startedAt: now,
    updatedAt: now,
    endedAt: null,
    exitCode: null,
    signal: null,
    output: "",
    error: "",
    child: null
  };
  installJobs.set(id, job);

  setImmediate(async () => {
    try {
      appendInstallOutput(job, `[saving]\nWriting current face to ${relativeRepoPath(localDesignPath)}\n`);
      writeLocalDesign(design);
      appendInstallOutput(job, `Saved ${relativeRepoPath(localDesignPath)}\n`);

      await runPowerShellStep(
        job,
        "building",
        buildScriptPath,
        ["-Device", device],
        "Build failed. Review the build log above."
      );

      await runPowerShellStep(
        job,
        "transferring",
        installScriptPath,
        [],
        "Transfer failed. Make sure the Garmin watch is connected and accessible from Windows."
      );

      job.status = "completed";
      job.phase = "completed";
      appendInstallOutput(job, "\n[completed]\nCurrent face was built and transferred to the watch.\n");
    } catch (error) {
      job.status = "failed";
      job.error = error.message;
      appendInstallOutput(job, `\n[error]\n${error.stack || error.message}\n`);
    } finally {
      job.updatedAt = new Date().toISOString();
      job.endedAt = job.updatedAt;
      job.child = null;
    }
  });

  return job;
}

function safeSnapshotName(value) {
  const fallback = new Date().toISOString().replace(/[:.]/g, "-");
  const raw = String(value || fallback).trim() || fallback;
  return raw.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").slice(0, 80);
}

function snapshotPath(name) {
  const safeName = safeSnapshotName(name).replace(/\.json$/i, "");
  return path.join(localSnapshotsRoot, `${safeName}.json`);
}

function listSnapshots() {
  if (!fs.existsSync(localSnapshotsRoot)) {
    return [];
  }

  return fs.readdirSync(localSnapshotsRoot)
    .filter((name) => name.endsWith(".json"))
    .map((filename) => {
      const file = path.join(localSnapshotsRoot, filename);
      const stat = fs.statSync(file);
      return {
        name: filename.replace(/\.json$/i, ""),
        filename,
        updatedAt: stat.mtime.toISOString()
      };
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

async function handleApi(req, res, url) {
  if (req.method === "GET" && url.pathname === "/api/design") {
    return send(res, 200, fs.readFileSync(activeDesignPath(), "utf8"));
  }

  if (req.method === "GET" && url.pathname === "/api/enum-mappings") {
    const mappingPath = activeEnumMappingsPath();
    return sendJson(res, 200, {
      ok: true,
      enumMappings: readActiveEnumMappings(),
      isLocal: isSamePath(mappingPath, localEnumMappingsPath),
      path: relativeRepoPath(mappingPath),
      localPath: relativeRepoPath(localEnumMappingsPath),
      templatePath: relativeRepoPath(templateEnumMappingsPath)
    });
  }

  if (req.method === "POST" && url.pathname === "/api/enum-mappings") {
    const raw = await readBody(req);
    let parsed;
    try {
      parsed = raw ? JSON.parse(raw) : {};
      validateEnumMappings(parsed.enumMappings);
    } catch (error) {
      return sendJson(res, 400, { ok: false, error: error.message });
    }
    writeLocalEnumMappings(parsed.enumMappings);
    const compile = compileDesign();
    if (compile.status !== 0) {
      return sendJson(res, 500, {
        ok: false,
        error: compile.stderr || compile.stdout
      });
    }
    return sendJson(res, 200, {
      ok: true,
      output: compile.stdout.trim(),
      path: relativeRepoPath(localEnumMappingsPath),
      generatedPath: relativeRepoPath(activeGeneratedPath())
    });
  }

  if (req.method === "POST" && url.pathname === "/api/watch/install") {
    const raw = await readBody(req);
    let parsed;
    try {
      parsed = raw ? JSON.parse(raw) : {};
    } catch (error) {
      return sendJson(res, 400, { ok: false, error: "Invalid JSON request body." });
    }
    if (!parsed.design || typeof parsed.design !== "object") {
      return sendJson(res, 400, { ok: false, error: "Design is required." });
    }
    try {
      const job = startInstallJob(parsed.design);
      return sendJson(res, 200, { ok: true, job: publicInstallJob(job) });
    } catch (error) {
      return sendJson(res, error.statusCode || 500, { ok: false, error: error.message });
    }
  }

  if (req.method === "GET" && url.pathname.startsWith("/api/watch/install/jobs/")) {
    const id = decodeURIComponent(url.pathname.replace("/api/watch/install/jobs/", ""));
    const job = installJobs.get(id);
    if (!job) {
      return sendJson(res, 404, { ok: false, error: "Watch install job not found." });
    }
    return sendJson(res, 200, { ok: true, job: publicInstallJob(job) });
  }

  if (req.method === "GET" && url.pathname === "/api/codex/info") {
    const projectFolder = resolveCodexProjectFolder(localRoot);
    const active = activeCodexJob();
    return sendJson(res, 200, {
      ok: true,
      defaultProjectFolder: projectFolder,
      allowedProjectRoot: projectFolder,
      command: codexCommandDisplay(projectFolder),
      sandbox: "workspace-write",
      approval: "never",
      activeJob: active ? publicJob(active) : null
    });
  }

  if (req.method === "POST" && url.pathname === "/api/codex/run") {
    const raw = await readBody(req);
    const parsed = raw ? JSON.parse(raw) : {};
    let projectFolder;
    try {
      projectFolder = resolveCodexProjectFolder(parsed.projectFolder);
    } catch (error) {
      return sendJson(res, 400, { ok: false, error: error.message });
    }
    let prompt = String(parsed.prompt || "").trim();
    if (!prompt) {
      return sendJson(res, 400, { ok: false, error: "Prompt is required." });
    }
    if (parsed.includeDesign === true) {
      const currentDesign = parsed.design || readActiveDesign();
      prompt = `${prompt}\n\n<current-face-design.json>\n${JSON.stringify(currentDesign, null, 2)}\n</current-face-design.json>`;
    }
    prompt = codexLocalGuard(prompt);
    try {
      const job = startCodexJob(projectFolder, prompt);
      return sendJson(res, 200, { ok: true, job: publicJob(job) });
    } catch (error) {
      return sendJson(res, error.statusCode || 500, { ok: false, error: error.message });
    }
  }

  if (req.method === "GET" && url.pathname.startsWith("/api/codex/jobs/")) {
    const id = decodeURIComponent(url.pathname.replace("/api/codex/jobs/", ""));
    const job = codexJobs.get(id);
    if (!job) {
      return sendJson(res, 404, { ok: false, error: "Codex job not found." });
    }
    return sendJson(res, 200, { ok: true, job: publicJob(job) });
  }

  if (req.method === "POST" && url.pathname.startsWith("/api/codex/jobs/") && url.pathname.endsWith("/cancel")) {
    const id = decodeURIComponent(url.pathname.replace("/api/codex/jobs/", "").replace(/\/cancel$/, ""));
    const job = codexJobs.get(id);
    if (!job) {
      return sendJson(res, 404, { ok: false, error: "Codex job not found." });
    }
    cancelCodexJob(job);
    return sendJson(res, 200, { ok: true, job: publicJob(job) });
  }

  if (req.method === "POST" && url.pathname === "/api/design") {
    const raw = await readBody(req);
    const parsed = JSON.parse(raw);
    writeLocalDesign(parsed);
    const compile = compileDesign();
    if (compile.status !== 0) {
      return sendJson(res, 500, {
        ok: false,
        error: compile.stderr || compile.stdout
      });
    }
    return sendJson(res, 200, {
      ok: true,
      output: compile.stdout.trim(),
      designPath: relativeRepoPath(localDesignPath),
      generatedPath: relativeRepoPath(localGeneratedPath)
    });
  }

  if (req.method === "GET" && url.pathname === "/api/snapshots") {
    return sendJson(res, 200, {
      snapshots: listSnapshots()
    });
  }

  if (req.method === "POST" && url.pathname === "/api/snapshots") {
    const raw = await readBody(req);
    const parsed = raw ? JSON.parse(raw) : {};
    const design = parsed.design || readActiveDesign();
    const file = snapshotPath(parsed.name);
    fs.mkdirSync(localSnapshotsRoot, { recursive: true });
    fs.writeFileSync(file, `${JSON.stringify(design, null, 2)}\n`, "utf8");
    return sendJson(res, 200, {
      ok: true,
      name: path.basename(file, ".json"),
      path: path.relative(repoRoot, file)
    });
  }

  if (req.method === "GET" && url.pathname.startsWith("/api/snapshots/")) {
    const name = decodeURIComponent(url.pathname.replace("/api/snapshots/", ""));
    const file = snapshotPath(name);
    if (!fs.existsSync(file)) {
      return sendJson(res, 404, { ok: false, error: "Snapshot not found" });
    }
    return send(res, 200, fs.readFileSync(file, "utf8"));
  }

  if (req.method === "POST" && url.pathname === "/api/export") {
    const raw = await readBody(req);
    const parsed = JSON.parse(raw);
    const match = /^data:image\/png;base64,(.+)$/.exec(parsed.dataUrl || "");
    if (!match) {
      return sendJson(res, 400, { ok: false, error: "Expected a PNG data URL." });
    }
    fs.mkdirSync(previewsRoot, { recursive: true });
    const outPath = path.join(previewsRoot, parsed.filename || "latest.png");
    fs.writeFileSync(outPath, Buffer.from(match[1], "base64"));
    return sendJson(res, 200, {
      ok: true,
      path: path.relative(repoRoot, outPath)
    });
  }

  if (req.method === "POST" && url.pathname === "/api/compile") {
    const compile = compileDesign();
    return sendJson(res, compile.status === 0 ? 200 : 500, {
      ok: compile.status === 0,
      output: compile.stdout.trim(),
      error: compile.stderr.trim()
    });
  }

  if (req.method === "GET" && url.pathname === "/api/assets") {
    return sendJson(res, 200, {
      assets: listAssets()
    });
  }

  if (req.method === "POST" && url.pathname === "/api/assets") {
    const raw = await readBody(req);
    let parsed;
    try {
      parsed = raw ? JSON.parse(raw) : {};
      const asset = saveLocalAsset(parsed);
      return sendJson(res, 200, {
        ok: true,
        asset,
        assets: listAssets(),
        path: relativeRepoPath(path.join(localDrawablesRoot, asset.filename)),
        drawablesPath: relativeRepoPath(path.join(localDrawablesRoot, "drawables.xml"))
      });
    } catch (error) {
      return sendJson(res, 400, { ok: false, error: error.message });
    }
  }

  return sendJson(res, 404, { ok: false, error: "Not found" });
}

async function handle(req, res) {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname.startsWith("/api/")) {
      return await handleApi(req, res, url);
    }

    if (url.pathname.startsWith("/drawables/")) {
      const assetPath = decodeURIComponent(url.pathname.replace("/drawables/", ""));
      const localFile = safeFile(localDrawablesRoot, assetPath);
      const templateFile = safeFile(templateDrawablesRoot, assetPath);
      const file = localFile && fs.existsSync(localFile) && fs.statSync(localFile).isFile()
        ? localFile
        : templateFile;
      if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
        return sendJson(res, 404, { ok: false, error: "Asset not found" });
      }
      return send(res, 200, fs.readFileSync(file), MIME[path.extname(file).toLowerCase()] || "application/octet-stream");
    }

    const pathname = url.pathname === "/" ? "/index.html" : url.pathname;
    const file = safeFile(staticRoot, pathname);
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      return sendJson(res, 404, { ok: false, error: "Not found" });
    }
    return send(res, 200, fs.readFileSync(file), MIME[path.extname(file).toLowerCase()] || "text/plain; charset=utf-8");
  } catch (error) {
    return sendJson(res, 500, {
      ok: false,
      error: error.message
    });
  }
}

const server = http.createServer(handle);
server.listen(port, "127.0.0.1", () => {
  console.log(`Garmin face editor: http://127.0.0.1:${port}/`);
});
