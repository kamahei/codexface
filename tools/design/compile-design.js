#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const repoRoot = path.resolve(__dirname, "..", "..");
const defaultDesignPath = path.join(repoRoot, "codex-face", "design", "face-design.json");
const defaultOutputPath = path.join(repoRoot, "codex-face", "source", "FaceDesign.mc");
const projectRoot = path.join(repoRoot, "codex-face");
const localRoot = path.join(projectRoot, "local");
const templateEnumMappingsPath = path.join(projectRoot, "design", "enum-mappings.json");
const localEnumMappingsPath = path.join(localRoot, "design", "enum-mappings.json");

const FONT_MAP = {
  xtiny: "Graphics.FONT_XTINY",
  tiny: "Graphics.FONT_TINY",
  small: "Graphics.FONT_SMALL",
  medium: "Graphics.FONT_MEDIUM",
  large: "Graphics.FONT_LARGE",
  numberMild: "Graphics.FONT_NUMBER_MILD",
  numberMedium: "Graphics.FONT_NUMBER_MEDIUM",
  numberHot: "Graphics.FONT_NUMBER_HOT"
};

let enumMappings = normalizeEnumMappings({});
let ENUM_VALUE_MAPS = enumMappings.enums;
let ENUM_ICON_RESOURCES = enumMappings.iconResources || {};
let WEATHER_CONDITION_SOURCES = sourcesForEnum("weatherCondition");

function loadEnumMappings(filePath) {
  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
  return normalizeEnumMappings(parsed);
}

function normalizeEnumMappings(parsed) {
  const enums = Array.isArray(parsed.enums) ? parsed.enums : [];
  return {
    version: parsed.version || 1,
    iconResources: parsed.iconResources || {},
    enums: enums.map((map) => ({
      ...map,
      sources: Array.isArray(map.sources) ? map.sources : [],
      values: Array.isArray(map.entries) ? map.entries : (Array.isArray(map.values) ? map.values : [])
    }))
  };
}

function useEnumMappings(filePath) {
  enumMappings = loadEnumMappings(filePath);
  ENUM_VALUE_MAPS = enumMappings.enums;
  ENUM_ICON_RESOURCES = enumMappings.iconResources || {};
  WEATHER_CONDITION_SOURCES = sourcesForEnum("weatherCondition");
}

function defaultEnumMappingsPathForDesign(designPath) {
  const resolvedDesign = path.resolve(designPath);
  if (isWithin(localRoot, resolvedDesign) && fs.existsSync(localEnumMappingsPath)) {
    return localEnumMappingsPath;
  }
  return templateEnumMappingsPath;
}

function isWithin(root, target) {
  const relative = path.relative(path.resolve(root), path.resolve(target));
  return relative === "" || (!!relative && !relative.startsWith("..") && !path.isAbsolute(relative));
}

function sourcesForEnum(enumId) {
  return ENUM_VALUE_MAPS.find((map) => map.id === enumId)?.sources || [];
}

function enumMapHasIcons(map) {
  return (map.values || []).some((entry) => entry.icon);
}

function enumMapForSource(source) {
  return ENUM_VALUE_MAPS.find((map) => (map.sources || []).includes(source || "")) || null;
}

function enumMapHasIconsForSource(source) {
  const map = enumMapForSource(source);
  return map ? enumMapHasIcons(map) : false;
}
function parseArgs(argv) {
  const args = {
    design: defaultDesignPath,
    out: defaultOutputPath,
    enumMappings: null
  };

  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--design") {
      args.design = path.resolve(argv[++i]);
    } else if (arg === "--out") {
      args.out = path.resolve(argv[++i]);
    } else if (arg === "--enum-mappings") {
      args.enumMappings = path.resolve(argv[++i]);
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node tools/design/compile-design.js [--design path] [--out path] [--enum-mappings path]");
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return args;
}

function assertNumber(value, name) {
  if (!Number.isFinite(value)) {
    throw new Error(`${name} must be a number`);
  }
  return value;
}

function colorToMonkey(hex, fallback = "#000000") {
  const value = typeof hex === "string" ? hex : fallback;
  const normalized = value.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Invalid color: ${value}`);
  }
  return `0x${normalized.toUpperCase()}`;
}

function capKey(key) {
  return `${key.slice(0, 1).toUpperCase()}${key.slice(1)}`;
}

function aodConfig(design) {
  return design?.aod && typeof design.aod === "object" ? design.aod : {};
}

function aodShiftPixels(design) {
  const config = aodConfig(design);
  if (config.enabled === false || config.burnInShift === false) {
    return 0;
  }
  return Math.max(0, Math.round(Number(config.burnInShiftPixels ?? 10)));
}

function aodColor(element, key, design) {
  const directKey = `aod${capKey(key)}`;
  if (typeof element[directKey] === "string") {
    return element[directKey];
  }
  if (key === "color" && typeof element.aodColor === "string") {
    return element.aodColor;
  }
  if (element.type === "background" && typeof aodConfig(design).background === "string") {
    return aodConfig(design).background;
  }
  if (typeof aodConfig(design).color === "string") {
    return aodConfig(design).color;
  }
  return null;
}

function colorExpression(element, key, fallback, design) {
  const normal = colorToMonkey(element[key], fallback);
  const lowPower = aodColor(element, key, design);
  if (!lowPower) {
    return normal;
  }
  return `(isAwake ? ${normal} : ${colorToMonkey(lowPower, fallback)})`;
}

function coordinateExpression(element, key, design) {
  const base = num(element[key], `${element.id}.${key}`);
  if (aodShiftPixels(design) <= 0 || element.aodNoShift === true) {
    return base;
  }
  return `(${base} + aodOffset${key.toUpperCase()})`;
}

function mcString(value) {
  return JSON.stringify(String(value ?? ""));
}

function fontToMonkey(font) {
  return FONT_MAP[font] || FONT_MAP.tiny;
}

function justifyToMonkey(element) {
  const align = element.align || "center";
  const valign = element.valign || "middle";
  const horizontal = {
    left: "Graphics.TEXT_JUSTIFY_LEFT",
    center: "Graphics.TEXT_JUSTIFY_CENTER",
    right: "Graphics.TEXT_JUSTIFY_RIGHT"
  }[align] || "Graphics.TEXT_JUSTIFY_CENTER";
  const vertical = {
    top: null,
    middle: "Graphics.TEXT_JUSTIFY_VCENTER",
    bottom: "Graphics.TEXT_JUSTIFY_BOTTOM"
  }[valign] || "Graphics.TEXT_JUSTIFY_VCENTER";

  return vertical ? `${horizontal} | ${vertical}` : horizontal;
}

function num(value, name) {
  return String(Math.round(assertNumber(Number(value), name)));
}

function dec(value, name) {
  const numeric = assertNumber(Number(value), name);
  return Number.isInteger(numeric) ? `${numeric}.0` : String(numeric);
}

function numbersToMonkey(values) {
  const numbers = [...new Set(values || [])]
    .map((value) => Number(value))
    .filter((value) => Number.isInteger(value) && value >= 1 && value <= 12)
    .sort((a, b) => a - b);
  return `[${numbers.join(", ")}]`;
}

function rotationToMonkey(element) {
  return dec(element.rotationDeg ?? 0, `${element.id}.rotationDeg`);
}

function drawableResourceToMonkey(resourceId, name) {
  const id = String(resourceId || "");
  if (!/^[A-Za-z_]\w*$/.test(id)) {
    throw new Error(`${name} must be a valid drawable resource id`);
  }
  return `$.Rez.Drawables.${id}`;
}

function iconResourceExpressionToMonkey(element) {
  if (element.iconVisible === false || !element.iconResourceId) {
    if (element.iconVisible !== false && enumMapHasIconsForSource(element.source || "")) {
      return `sourceIconResource(data, ${mcString(element.source || "steps")}, null)`;
    }
    return "null";
  }
  return drawableResourceToMonkey(element.iconResourceId, `${element.id}.iconResourceId`);
}

function iconNameToMonkey(element) {
  if (element.iconVisible === false || element.iconResourceId) {
    return mcString("");
  }
  return mcString(element.icon || element.source || "steps");
}

function iconNameExpressionToMonkey(element) {
  if (element.iconVisible === false || element.iconResourceId) {
    return iconNameToMonkey(element);
  }
  if (!enumMapHasIconsForSource(element.source || "")) {
    return iconNameToMonkey(element);
  }
  return `sourceIcon(data, ${mcString(element.source || "steps")}, ${iconNameToMonkey(element)})`;
}

function dataTextExpressionToMonkey(element, fallbackSource) {
  if (element.valueVisible === false) {
    return mcString("");
  }
  return `${mcString(element.prefix)} + sourceValue(data, ${mcString(element.source || fallbackSource)}) + ${mcString(element.suffix)}`;
}

function monkeySourceCheck(sources, variableName = "source") {
  return sources.map((source) => `${variableName}.equals(${mcString(source)})`).join(" || ");
}

function monkeyValueCheck(values) {
  return values.map((value) => `value.equals(${mcString(value)})`).join(" || ");
}

function monkeyEnumValueFunction(functionName, entries, returnKey = "label", fallback = "value") {
  const body = entries
    .map((entry) => `        if (${monkeyValueCheck(entry.values)}) { return ${mcString(entry[returnKey])}; }`)
    .join("\n");
  return `    function ${functionName}(value as String) as String {
${body}
        return ${fallback};
    }`;
}

function monkeyEnumResourceFunction(map) {
  const functionName = map.resourceFunctionName || `${map.functionName}Resource`;
  const body = map.values
    .map((entry) => {
      const resourceId = entry.resourceId || ENUM_ICON_RESOURCES[entry.icon];
      return resourceId ? `        if (${monkeyValueCheck(entry.values)}) { return ${drawableResourceToMonkey(resourceId, `${map.id}.${entry.icon}`)}; }` : "";
    })
    .filter(Boolean)
    .join("\n");
  return `    function ${functionName}(value as String) as ResourceId? {
${body}
        return null;
    }`;
}

function monkeyEnumHelpers(sources) {
  const sourceSet = new Set(sources);
  const activeMaps = ENUM_VALUE_MAPS.filter((map) => map.sources.some((source) => sourceSet.has(source)));
  if (activeMaps.length === 0) {
    return "";
  }

  const enumValueBranches = activeMaps
    .map((map) => `        if (${monkeySourceCheck(map.sources)}) { return ${map.functionName}(value); }`)
    .join("\n");
  const labelFunctions = activeMaps
    .map((map) => monkeyEnumValueFunction(map.functionName, map.values))
    .join("\n\n");
  const iconMaps = activeMaps.filter(enumMapHasIcons);
  const iconSourceBranches = iconMaps
    .map((map) => `            if (${monkeySourceCheck(map.sources)}) {
                var icon = ${map.iconFunctionName || `${map.functionName}Icon`}(value);
                if (!icon.equals("")) {
                    return icon;
                }
            }`)
    .join("\n");
  const resourceSourceBranches = iconMaps
    .map((map) => `            if (${monkeySourceCheck(map.sources)}) {
                var resource = ${map.resourceFunctionName || `${map.functionName}Resource`}(value);
                if (resource != null) {
                    return resource;
                }
            }`)
    .join("\n");
  const sourceIconFunction = iconMaps.length > 0 ? `
    function sourceIcon(data as Dictionary, source as String, fallbackIcon as String) as String {
        var value = data[source];
        if (value != null) {
            value = value.toString();
${iconSourceBranches}
        }
        return fallbackIcon;
    }

    function sourceIconResource(data as Dictionary, source as String, fallbackResource as ResourceId?) as ResourceId? {
        var value = data[source];
        if (value != null) {
            value = value.toString();
${resourceSourceBranches}
        }
        return fallbackResource;
    }
` : "";
  const iconFunctions = iconMaps
    .map((map) => monkeyEnumValueFunction(map.iconFunctionName || `${map.functionName}Icon`, map.values, "icon", mcString("")))
    .join("\n\n");
  const iconResourceFunctions = iconMaps
    .map((map) => monkeyEnumResourceFunction(map))
    .join("\n\n");

  return `    function enumValue(source as String, value as String) as String {
        if (value.equals("--")) {
            return value;
        }
${enumValueBranches}
        return value;
    }

${labelFunctions}
${sourceIconFunction}${iconFunctions ? `\n${iconFunctions}\n` : ""}${iconResourceFunctions ? `\n${iconResourceFunctions}\n` : ""}
`;
}

function sortedElements(design) {
  return [...(design.elements || [])]
    .filter((element) => element.visible !== false)
    .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
}

function usedSources(elements) {
  return [...new Set(elements
    .filter((element) => element.type === "dataText" || element.type === "iconDataText")
    .map((element) => element.source)
    .filter(Boolean))].sort();
}

function powerCondition(element) {
  const conditions = [];
  const aodOnly = element.aodOnly === true || element.sleepOnly === true;
  const awakeOnly = element.activeOnly === true || element.awakeOnly === true || element.aodHidden === true || element.sleepHidden === true;
  if (aodOnly) {
    conditions.push("!isAwake");
  }
  if (awakeOnly) {
    conditions.push("isAwake");
  }
  return conditions.join(" && ");
}

function guardPower(element, lines) {
  const condition = powerCondition(element);
  if (!condition) {
    return lines;
  }
  return [
    `        if (${condition}) {`,
    ...lines.map((line) => `    ${line}`),
    "        }"
  ];
}

function lineForElement(element, design) {
  const type = element.type;
  const x = "x" in element ? coordinateExpression(element, "x", design) : "0";
  const y = "y" in element ? coordinateExpression(element, "y", design) : "0";
  let lines;

  if (type === "background") {
    const color = colorExpression(element, "color", design.theme?.background || "#000000", design);
    lines = [
      `        dc.setColor(${color}, ${color});`,
      "        dc.clear();"
    ];
    return guardPower(element, lines);
  }

  if (type === "bitmap") {
    if (!element.resourceId) {
      return guardPower(element, [`        // Bitmap ${element.id} has no resourceId yet.`]);
    }
    lines = [
      `        drawBitmap(dc, $.Rez.Drawables.${element.resourceId}, ${x}, ${y}, ${num(element.width, `${element.id}.width`)}, ${num(element.height, `${element.id}.height`)}, ${rotationToMonkey(element)});`
    ];
    return guardPower(element, lines);
  }

  if (type === "ring") {
    lines = [
      `        dc.setColor(${colorExpression(element, "color", "#ffffff", design)}, Graphics.COLOR_TRANSPARENT);`,
      `        dc.setPenWidth(${num(element.strokeWidth ?? 1, `${element.id}.strokeWidth`)});`,
      `        dc.drawCircle(${x}, ${y}, ${num(element.radius, `${element.id}.radius`)});`
    ];
    return guardPower(element, lines);
  }

  if (type === "ticks") {
    lines = [
      `        drawTicks(dc, ${x}, ${y}, ${num(element.count, `${element.id}.count`)}, ${num(element.radiusOuter, `${element.id}.radiusOuter`)}, ${num(element.majorEvery ?? 5, `${element.id}.majorEvery`)}, ${num(element.majorLength ?? 16, `${element.id}.majorLength`)}, ${num(element.minorLength ?? 8, `${element.id}.minorLength`)}, ${num(element.majorWidth ?? 3, `${element.id}.majorWidth`)}, ${num(element.minorWidth ?? 1, `${element.id}.minorWidth`)}, ${colorExpression(element, "majorColor", "#ffffff", design)}, ${colorExpression(element, "minorColor", "#777777", design)}, ${dec(element.startAngleDeg ?? -90, `${element.id}.startAngleDeg`)});`
    ];
    return guardPower(element, lines);
  }

  if (type === "text") {
    lines = [
      `        dc.setColor(${colorExpression(element, "color", "#ffffff", design)}, Graphics.COLOR_TRANSPARENT);`,
      `        drawRotatedText(dc, ${x}, ${y}, ${fontToMonkey(element.font)}, ${mcString(element.text)}, ${justifyToMonkey(element)}, ${rotationToMonkey(element)});`
    ];
    return guardPower(element, lines);
  }

  if (type === "hourNumerals") {
    lines = [
      `        drawHourNumerals(dc, ${x}, ${y}, ${num(element.radius ?? 160, `${element.id}.radius`)}, ${fontToMonkey(element.font)}, ${colorExpression(element, "color", "#ffffff", design)}, ${mcString(element.mode || "cardinal")}, ${numbersToMonkey(element.numbers)}, ${justifyToMonkey(element)}, ${rotationToMonkey(element)});`
    ];
    return guardPower(element, lines);
  }

  if (type === "dataText") {
    lines = [
      `        dc.setColor(${colorExpression(element, "color", "#ffffff", design)}, Graphics.COLOR_TRANSPARENT);`,
      `        drawRotatedText(dc, ${x}, ${y}, ${fontToMonkey(element.font)}, ${dataTextExpressionToMonkey(element, "date")}, ${justifyToMonkey(element)}, ${rotationToMonkey(element)});`
    ];
    return guardPower(element, lines);
  }

  if (type === "iconDataText") {
    lines = [
      `        drawIconDataText(dc, ${x}, ${y}, ${fontToMonkey(element.font)}, ${iconResourceExpressionToMonkey(element)}, ${iconNameExpressionToMonkey(element)}, ${dataTextExpressionToMonkey(element, "steps")}, ${colorExpression(element, "color", "#ffffff", design)}, ${colorExpression(element, "iconColor", element.iconColor || element.color || "#ffffff", design)}, ${num(element.iconSize ?? 14, `${element.id}.iconSize`)}, ${num(element.gap ?? 5, `${element.id}.gap`)}, ${mcString(element.align || "center")}, ${rotationToMonkey(element)});`
    ];
    return guardPower(element, lines);
  }

  if (type === "hand") {
    lines = [
      `        drawHand(dc, ${x}, ${y}, ${angleExpression(element)}, ${num(element.length, `${element.id}.length`)}, ${num(element.tailLength ?? 0, `${element.id}.tailLength`)}, ${num(element.width, `${element.id}.width`)}, ${colorExpression(element, "color", "#ffffff", design)}, ${num(element.capRadius ?? 0, `${element.id}.capRadius`)});`
    ];
    return guardPower(element, lines);
  }

  return guardPower(element, [`        // Unsupported element type ${type} for ${element.id}.`]);
}

function angleExpression(element) {
  const offset = Number(element.angleOffsetDeg || 0);
  const offsetExpr = offset === 0 ? "" : ` + Math.toRadians(${dec(offset, `${element.id}.angleOffsetDeg`)})`;
  if (element.source === "hour") {
    return `((((clockTime.hour % 12) * 60) + clockTime.min) / 720.0) * Math.PI * 2${offsetExpr}`;
  }
  if (element.source === "minute") {
    return `((clockTime.min + (clockTime.sec / 60.0)) / 60.0) * Math.PI * 2${offsetExpr}`;
  }
  if (element.source === "second") {
    return `(clockTime.sec / 60.0) * Math.PI * 2${offsetExpr}`;
  }
  return `Math.toRadians(${dec(element.angleDeg ?? 0, `${element.id}.angleDeg`)})${offsetExpr}`;
}

function generateMonkeyC(design, designSourceLabel = "codex-face/design/face-design.json") {
  const elements = sortedElements(design);
  const body = elements.flatMap((element) => lineForElement(element, design)).join("\n");
  const sources = usedSources(elements);
  const enumHelpers = monkeyEnumHelpers(sources);
  const sourceValueReturn = enumHelpers ? "enumValue(source, value.toString())" : "value.toString()";
  const sourceChecks = sources
    .map((source) => `        if (source.equals(${mcString(source)})) { return true; }`)
    .join("\n");
  const sourceBody = sourceChecks ? `${sourceChecks}\n        return false;` : "        return false;";
  const burnInShift = aodShiftPixels(design);

  const normalizedDesignSourceLabel = designSourceLabel.split(path.sep).join("/");

  return `// Generated by tools/design/compile-design.js. Edit ${normalizedDesignSourceLabel} instead.

import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.WatchUi;

module FaceDesign {

    function draw(dc as Dc, clockTime as System.ClockTime, data as Dictionary, isAwake as Boolean, burnInProtected as Boolean) as Void {
        var aodOffsetX = isAwake ? 0 : burnInOffsetX(clockTime, burnInProtected, ${burnInShift});
        var aodOffsetY = isAwake ? 0 : burnInOffsetY(clockTime, burnInProtected, ${burnInShift});
${body}
        dc.setPenWidth(1);
    }

    function burnInOffsetX(clockTime as System.ClockTime, burnInProtected as Boolean, amount as Number) as Number {
        if (!burnInProtected || amount <= 0) { return 0; }
        var index = clockTime.min % 9;
        if (index == 0) { return -amount; }
        if (index == 1) { return 0; }
        if (index == 2) { return amount; }
        if (index == 3) { return amount; }
        if (index == 4) { return amount; }
        if (index == 5) { return 0; }
        if (index == 6) { return -amount; }
        if (index == 7) { return -amount; }
        return 0;
    }

    function burnInOffsetY(clockTime as System.ClockTime, burnInProtected as Boolean, amount as Number) as Number {
        if (!burnInProtected || amount <= 0) { return 0; }
        var index = clockTime.min % 9;
        if (index == 0) { return -amount; }
        if (index == 1) { return -amount; }
        if (index == 2) { return -amount; }
        if (index == 3) { return 0; }
        if (index == 4) { return amount; }
        if (index == 5) { return amount; }
        if (index == 6) { return amount; }
        if (index == 7) { return 0; }
        return 0;
    }

    function sourceValue(data as Dictionary, source as String) as String {
        var value = data[source];
        if (value == null) {
            return "--";
        }
        return ${sourceValueReturn};
    }

${enumHelpers}

    function wantsSource(source as String) as Boolean {
${sourceBody}
    }

    function drawHourNumerals(dc as Dc, cx as Number, cy as Number, radius as Number, font as FontType, color as Number, mode as String, customNumbers as Array<Number>, justification as Number, rotationDeg as Float) as Void {
        var numbers = customNumbers;
        if (mode.equals("none")) {
            return;
        } else if (mode.equals("all")) {
            numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        } else if (mode.equals("cardinal")) {
            numbers = [3, 6, 9, 12];
        }

        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        for (var i = 0; i < numbers.size(); i++) {
            var hour = numbers[i];
            var normalized = hour % 12;
            var angle = Math.toRadians(rotationDeg - 90.0 + (normalized * 30.0));
            var x = cx + (radius * Math.cos(angle));
            var y = cy + (radius * Math.sin(angle));
            drawRotatedText(dc, x, y, font, hour.toString(), justification, rotationDeg);
        }
    }

    function drawRotatedText(dc as Dc, x as Numeric, y as Numeric, font as FontType, text as String, justification as Number, rotationDeg as Float) as Void {
        if (rotationDeg == 0.0) {
            dc.drawText(x, y, font, text, justification);
            return;
        }

        var vectorFont = Graphics.getVectorFont({ :font => font, :size => Graphics.getFontHeight(font) });
        if (vectorFont == null) {
            dc.drawText(x, y, font, text, justification);
            return;
        }

        dc.drawAngledText(x, y, vectorFont, text, justification, -rotationDeg);
    }

    function drawIconDataText(dc as Dc, x as Numeric, y as Numeric, font as FontType, iconResourceId as ResourceId?, icon as String, text as String, color as Number, iconColor as Number, iconSize as Number, gap as Number, align as String, rotationDeg as Float) as Void {
        var textWidth = dc.getTextWidthInPixels(text, font);
        var hasIcon = (iconResourceId != null) || !icon.equals("");
        var hasText = !text.equals("");
        var totalWidth = hasIcon ? (hasText ? iconSize + gap + textWidth : iconSize) : textWidth;
        var startX = x;

        if (align.equals("center")) {
            startX = x - (totalWidth / 2);
        } else if (align.equals("right")) {
            startX = x - totalWidth;
        }

        var angle = Math.toRadians(rotationDeg);
        var cos = Math.cos(angle);
        var sin = Math.sin(angle);
        var textX = (hasIcon && hasText) ? startX + iconSize + gap : startX;
        var textPoint = rotatePoint(x, y, textX, y, cos, sin);

        if (hasIcon) {
            var iconPoint = rotatePoint(x, y, startX + (iconSize / 2), y, cos, sin);
            if (iconResourceId != null) {
                drawBitmap(dc, iconResourceId as ResourceId, iconPoint[0], iconPoint[1], iconSize, iconSize, rotationDeg);
            } else {
                drawMetricIcon(dc, icon, iconPoint[0], iconPoint[1], iconSize, iconColor, rotationDeg);
            }
        }

        if (hasText) {
            dc.setColor(color, Graphics.COLOR_TRANSPARENT);
            drawRotatedText(dc, textPoint[0], textPoint[1], font, text, Graphics.TEXT_JUSTIFY_LEFT | Graphics.TEXT_JUSTIFY_VCENTER, rotationDeg);
        }
    }

    function rotatePoint(cx as Numeric, cy as Numeric, x as Numeric, y as Numeric, cos as Float, sin as Float) as [Numeric, Numeric] {
        return [cx + ((x - cx) * cos) - ((y - cy) * sin), cy + ((x - cx) * sin) + ((y - cy) * cos)];
    }

    function drawRotatedLine(dc as Dc, cx as Numeric, cy as Numeric, x1 as Numeric, y1 as Numeric, x2 as Numeric, y2 as Numeric, cos as Float, sin as Float) as Void {
        var startPoint = rotatePoint(cx, cy, x1, y1, cos, sin);
        var endPoint = rotatePoint(cx, cy, x2, y2, cos, sin);
        dc.drawLine(startPoint[0], startPoint[1], endPoint[0], endPoint[1]);
    }

    function drawRotatedRectangle(dc as Dc, cx as Numeric, cy as Numeric, x as Numeric, y as Numeric, width as Numeric, height as Numeric, cos as Float, sin as Float) as Void {
        drawRotatedLine(dc, cx, cy, x, y, x + width, y, cos, sin);
        drawRotatedLine(dc, cx, cy, x + width, y, x + width, y + height, cos, sin);
        drawRotatedLine(dc, cx, cy, x + width, y + height, x, y + height, cos, sin);
        drawRotatedLine(dc, cx, cy, x, y + height, x, y, cos, sin);
    }

    function drawMetricIcon(dc as Dc, icon as String, cx as Numeric, cy as Numeric, size as Number, color as Number, rotationDeg as Float) as Void {
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.setPenWidth(2);
        var angle = Math.toRadians(rotationDeg);
        var cos = Math.cos(angle);
        var sin = Math.sin(angle);

        if (icon.equals("heartRate") || icon.equals("heart")) {
            var half = size / 2;
            var points = new Array<[Numeric, Numeric]>[6];
            points[0] = rotatePoint(cx, cy, cx, cy + half, cos, sin);
            points[1] = rotatePoint(cx, cy, cx - half, cy, cos, sin);
            points[2] = rotatePoint(cx, cy, cx - (half / 2), cy - half, cos, sin);
            points[3] = rotatePoint(cx, cy, cx, cy - (half / 4), cos, sin);
            points[4] = rotatePoint(cx, cy, cx + (half / 2), cy - half, cos, sin);
            points[5] = rotatePoint(cx, cy, cx + half, cy, cos, sin);
            dc.setColor(color, color);
            dc.fillPolygon(points);
        } else if (icon.equals("battery")) {
            var w = size;
            var h = size / 2;
            drawRotatedRectangle(dc, cx, cy, cx - (w / 2), cy - (h / 2), w, h, cos, sin);
            drawRotatedLine(dc, cx, cy, cx + (w / 2) + 1, cy - 2, cx + (w / 2) + 1, cy + 2, cos, sin);
        } else if (icon.equals("calories")) {
            var caloriePoint = rotatePoint(cx, cy, cx, cy + 1, cos, sin);
            dc.drawCircle(caloriePoint[0], caloriePoint[1], size / 3);
            drawRotatedLine(dc, cx, cy, cx, cy - (size / 2), cx - (size / 4), cy, cos, sin);
            drawRotatedLine(dc, cx, cy, cx, cy - (size / 2), cx + (size / 4), cy, cos, sin);
        } else if (icon.equals("distance")) {
            var leftPoint = rotatePoint(cx, cy, cx - (size / 4), cy + (size / 4), cos, sin);
            var rightPoint = rotatePoint(cx, cy, cx + (size / 4), cy + (size / 4), cos, sin);
            dc.drawCircle(leftPoint[0], leftPoint[1], size / 5);
            dc.drawCircle(rightPoint[0], rightPoint[1], size / 5);
            drawRotatedLine(dc, cx, cy, cx - (size / 4), cy + (size / 4), cx, cy - (size / 3), cos, sin);
            drawRotatedLine(dc, cx, cy, cx + (size / 4), cy + (size / 4), cx, cy - (size / 3), cos, sin);
        } else if (icon.equals("weatherClear")) {
            var sunPoint = rotatePoint(cx, cy, cx, cy, cos, sin);
            dc.drawCircle(sunPoint[0], sunPoint[1], size / 4);
            drawRotatedLine(dc, cx, cy, cx, cy - (size / 2), cx, cy - (size / 3), cos, sin);
            drawRotatedLine(dc, cx, cy, cx, cy + (size / 3), cx, cy + (size / 2), cos, sin);
            drawRotatedLine(dc, cx, cy, cx - (size / 2), cy, cx - (size / 3), cy, cos, sin);
            drawRotatedLine(dc, cx, cy, cx + (size / 3), cy, cx + (size / 2), cy, cos, sin);
        } else if (icon.equals("weatherPartlyCloudy")) {
            var sun = rotatePoint(cx, cy, cx - (size / 5), cy - (size / 5), cos, sin);
            dc.drawCircle(sun[0], sun[1], size / 5);
            drawWeatherCloud(dc, cx, cy, size, cos, sin);
        } else if (icon.equals("weatherRain")) {
            drawWeatherCloud(dc, cx, cy, size, cos, sin);
            drawRotatedLine(dc, cx, cy, cx - (size / 6), cy + (size / 4), cx - (size / 4), cy + (size / 2), cos, sin);
            drawRotatedLine(dc, cx, cy, cx + (size / 6), cy + (size / 4), cx + (size / 12), cy + (size / 2), cos, sin);
        } else if (icon.equals("weatherSnow")) {
            drawWeatherCloud(dc, cx, cy, size, cos, sin);
            drawRotatedLine(dc, cx, cy, cx - (size / 5), cy + (size / 3), cx - (size / 5), cy + (size / 2), cos, sin);
            drawRotatedLine(dc, cx, cy, cx + (size / 5), cy + (size / 3), cx + (size / 5), cy + (size / 2), cos, sin);
            drawRotatedLine(dc, cx, cy, cx - (size / 4), cy + (size / 2), cx - (size / 6), cy + (size / 2), cos, sin);
            drawRotatedLine(dc, cx, cy, cx + (size / 6), cy + (size / 2), cx + (size / 4), cy + (size / 2), cos, sin);
        } else if (icon.equals("weatherStorm")) {
            drawWeatherCloud(dc, cx, cy, size, cos, sin);
            drawRotatedLine(dc, cx, cy, cx, cy + (size / 4), cx - (size / 8), cy + (size / 2), cos, sin);
            drawRotatedLine(dc, cx, cy, cx - (size / 8), cy + (size / 2), cx + (size / 7), cy + (size / 2), cos, sin);
            drawRotatedLine(dc, cx, cy, cx + (size / 7), cy + (size / 2), cx, cy + (size * 3 / 4), cos, sin);
        } else if (icon.equals("weatherFog")) {
            drawWeatherCloud(dc, cx, cy, size, cos, sin);
            drawRotatedLine(dc, cx, cy, cx - (size / 2), cy + (size / 3), cx + (size / 2), cy + (size / 3), cos, sin);
            drawRotatedLine(dc, cx, cy, cx - (size / 3), cy + (size / 2), cx + (size / 3), cy + (size / 2), cos, sin);
        } else if (icon.equals("weatherWind")) {
            drawRotatedLine(dc, cx, cy, cx - (size / 2), cy - (size / 5), cx + (size / 3), cy - (size / 5), cos, sin);
            drawRotatedLine(dc, cx, cy, cx - (size / 3), cy, cx + (size / 2), cy, cos, sin);
            drawRotatedLine(dc, cx, cy, cx - (size / 2), cy + (size / 5), cx + (size / 4), cy + (size / 5), cos, sin);
        } else if (icon.equals("weather") || icon.equals("weatherCloudy")) {
            drawWeatherCloud(dc, cx, cy, size, cos, sin);
        } else {
            drawRotatedLine(dc, cx, cy, cx - (size / 4), cy + (size / 3), cx, cy - (size / 3), cos, sin);
            drawRotatedLine(dc, cx, cy, cx, cy - (size / 3), cx + (size / 4), cy + (size / 3), cos, sin);
            drawRotatedLine(dc, cx, cy, cx - (size / 3), cy + (size / 3), cx + (size / 3), cy + (size / 3), cos, sin);
        }
    }

    function drawWeatherCloud(dc as Dc, cx as Numeric, cy as Numeric, size as Number, cos as Float, sin as Float) as Void {
        var left = rotatePoint(cx, cy, cx - (size / 5), cy + (size / 10), cos, sin);
        var right = rotatePoint(cx, cy, cx + (size / 6), cy + (size / 12), cos, sin);
        dc.drawCircle(left[0], left[1], size / 4);
        dc.drawCircle(right[0], right[1], size / 5);
        drawRotatedLine(dc, cx, cy, cx - (size / 2), cy + (size / 4), cx + (size / 2), cy + (size / 4), cos, sin);
    }

    function drawTicks(dc as Dc, cx as Number, cy as Number, count as Number, radiusOuter as Number, majorEvery as Number, majorLength as Number, minorLength as Number, majorWidth as Number, minorWidth as Number, majorColor as Number, minorColor as Number, startAngleDeg as Float) as Void {
        for (var i = 0; i < count; i++) {
            var isMajor = (i % majorEvery) == 0;
            var length = isMajor ? majorLength : minorLength;
            var width = isMajor ? majorWidth : minorWidth;
            var color = isMajor ? majorColor : minorColor;
            var angle = Math.toRadians(startAngleDeg + ((360.0 / count) * i));
            var x1 = cx + ((radiusOuter - length) * Math.cos(angle));
            var y1 = cy + ((radiusOuter - length) * Math.sin(angle));
            var x2 = cx + (radiusOuter * Math.cos(angle));
            var y2 = cy + (radiusOuter * Math.sin(angle));

            dc.setColor(color, Graphics.COLOR_TRANSPARENT);
            dc.setPenWidth(width);
            dc.drawLine(x1, y1, x2, y2);
        }
    }

    function drawHand(dc as Dc, cx as Number, cy as Number, angle as Float, handLength as Number, tailLength as Number, width as Number, color as Number, capRadius as Number) as Void {
        var half = width / 2.0;
        var coords = [[-half, tailLength], [-half, -handLength], [half, -handLength], [half, tailLength]];
        var points = new Array<[Numeric, Numeric]>[4];
        var cos = Math.cos(angle);
        var sin = Math.sin(angle);

        for (var i = 0; i < 4; i++) {
            var x = (coords[i][0] * cos) - (coords[i][1] * sin) + 0.5;
            var y = (coords[i][0] * sin) + (coords[i][1] * cos) + 0.5;
            points[i] = [cx + x, cy + y];
        }

        dc.setColor(color, color);
        dc.fillPolygon(points);

        if (capRadius > 0) {
            dc.fillCircle(cx, cy, capRadius);
        }
    }

    function drawBitmap(dc as Dc, resourceId as ResourceId, x as Number, y as Number, width as Number, height as Number, rotationDeg as Float) as Void {
        var bitmap = WatchUi.loadResource(resourceId) as BitmapResource?;
        if (bitmap == null) {
            return;
        }

        var bitmapWidth = bitmap.getWidth();
        var bitmapHeight = bitmap.getHeight();

        if (width <= 0) {
            width = bitmapWidth;
        }
        if (height <= 0) {
            height = bitmapHeight;
        }

        var drawX = x - (width / 2);
        var drawY = y - (height / 2);

        if (rotationDeg == 0.0) {
            dc.drawScaledBitmap(drawX, drawY, width, height, bitmap);
            return;
        }

        var scaleX = width / (bitmapWidth * 1.0);
        var scaleY = height / (bitmapHeight * 1.0);
        var angle = Math.toRadians(rotationDeg);
        var cos = Math.cos(angle);
        var sin = Math.sin(angle);
        var transform = new Graphics.AffineTransform();
        transform.setMatrix([
            cos * scaleX,
            -sin * scaleY,
            x - ((bitmapWidth / 2.0) * cos * scaleX) + ((bitmapHeight / 2.0) * sin * scaleY),
            sin * scaleX,
            cos * scaleY,
            y - ((bitmapWidth / 2.0) * sin * scaleX) - ((bitmapHeight / 2.0) * cos * scaleY)
        ]);

        dc.drawBitmap2(0, 0, bitmap, { :transform => transform, :filterMode => Graphics.FILTER_MODE_POINT });
    }
}
`;
}

function main() {
  const args = parseArgs(process.argv);
  const enumMappingsFile = args.enumMappings || defaultEnumMappingsPathForDesign(args.design);
  useEnumMappings(enumMappingsFile);
  const design = JSON.parse(fs.readFileSync(args.design, "utf8"));
  const designSourceLabel = path.relative(repoRoot, args.design) || args.design;
  const output = generateMonkeyC(design, designSourceLabel);
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, output, "utf8");
  console.log(`Generated ${path.relative(repoRoot, args.out)} from ${path.relative(repoRoot, args.design)} using ${path.relative(repoRoot, enumMappingsFile)}`);
}

if (require.main === module) {
  main();
}
