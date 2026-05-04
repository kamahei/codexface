#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const repoRoot = path.resolve(__dirname, "..", "..");
const defaultDesignPath = path.join(repoRoot, "codex-face", "design", "face-design.json");
const defaultOutputPath = path.join(repoRoot, "codex-face", "source", "FaceDesign.mc");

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

function parseArgs(argv) {
  const args = {
    design: defaultDesignPath,
    out: defaultOutputPath
  };

  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--design") {
      args.design = path.resolve(argv[++i]);
    } else if (arg === "--out") {
      args.out = path.resolve(argv[++i]);
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node tools/design/compile-design.js [--design path] [--out path]");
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

function lineForElement(element) {
  const type = element.type;

  if (type === "background") {
    return [
      `        dc.setColor(${colorToMonkey(element.color)}, ${colorToMonkey(element.color)});`,
      "        dc.clear();"
    ];
  }

  if (type === "bitmap") {
    if (!element.resourceId) {
      return [`        // Bitmap ${element.id} has no resourceId yet.`];
    }
    return [
      `        drawBitmap(dc, $.Rez.Drawables.${element.resourceId}, ${num(element.x, `${element.id}.x`)}, ${num(element.y, `${element.id}.y`)}, ${num(element.width, `${element.id}.width`)}, ${num(element.height, `${element.id}.height`)});`
    ];
  }

  if (type === "ring") {
    return [
      `        dc.setColor(${colorToMonkey(element.color)}, Graphics.COLOR_TRANSPARENT);`,
      `        dc.setPenWidth(${num(element.strokeWidth ?? 1, `${element.id}.strokeWidth`)});`,
      `        dc.drawCircle(${num(element.x, `${element.id}.x`)}, ${num(element.y, `${element.id}.y`)}, ${num(element.radius, `${element.id}.radius`)});`
    ];
  }

  if (type === "ticks") {
    return [
      `        drawTicks(dc, ${num(element.x, `${element.id}.x`)}, ${num(element.y, `${element.id}.y`)}, ${num(element.count, `${element.id}.count`)}, ${num(element.radiusOuter, `${element.id}.radiusOuter`)}, ${num(element.majorEvery ?? 5, `${element.id}.majorEvery`)}, ${num(element.majorLength ?? 16, `${element.id}.majorLength`)}, ${num(element.minorLength ?? 8, `${element.id}.minorLength`)}, ${num(element.majorWidth ?? 3, `${element.id}.majorWidth`)}, ${num(element.minorWidth ?? 1, `${element.id}.minorWidth`)}, ${colorToMonkey(element.majorColor)}, ${colorToMonkey(element.minorColor)}, ${dec(element.startAngleDeg ?? -90, `${element.id}.startAngleDeg`)});`
    ];
  }

  if (type === "text") {
    return [
      `        dc.setColor(${colorToMonkey(element.color)}, Graphics.COLOR_TRANSPARENT);`,
      `        dc.drawText(${num(element.x, `${element.id}.x`)}, ${num(element.y, `${element.id}.y`)}, ${fontToMonkey(element.font)}, ${mcString(element.text)}, ${justifyToMonkey(element)});`
    ];
  }

  if (type === "hourNumerals") {
    return [
      `        drawHourNumerals(dc, ${num(element.x, `${element.id}.x`)}, ${num(element.y, `${element.id}.y`)}, ${num(element.radius ?? 160, `${element.id}.radius`)}, ${fontToMonkey(element.font)}, ${colorToMonkey(element.color)}, ${mcString(element.mode || "cardinal")}, ${numbersToMonkey(element.numbers)}, ${justifyToMonkey(element)});`
    ];
  }

  if (type === "dataText") {
    return [
      `        dc.setColor(${colorToMonkey(element.color)}, Graphics.COLOR_TRANSPARENT);`,
      `        dc.drawText(${num(element.x, `${element.id}.x`)}, ${num(element.y, `${element.id}.y`)}, ${fontToMonkey(element.font)}, ${mcString(element.prefix)} + sourceValue(data, ${mcString(element.source || "date")}) + ${mcString(element.suffix)}, ${justifyToMonkey(element)});`
    ];
  }

  if (type === "iconDataText") {
    return [
      `        drawIconDataText(dc, ${num(element.x, `${element.id}.x`)}, ${num(element.y, `${element.id}.y`)}, ${fontToMonkey(element.font)}, ${mcString(element.icon || element.source || "steps")}, ${mcString(element.prefix)} + sourceValue(data, ${mcString(element.source || "steps")}) + ${mcString(element.suffix)}, ${colorToMonkey(element.color)}, ${colorToMonkey(element.iconColor || element.color)}, ${num(element.iconSize ?? 14, `${element.id}.iconSize`)}, ${num(element.gap ?? 5, `${element.id}.gap`)}, ${mcString(element.align || "center")});`
    ];
  }

  if (type === "hand") {
    const activeGuard = element.activeOnly ? " && isAwake" : "";
    return [
      `        if (${element.visible !== false}${activeGuard}) {`,
      `            drawHand(dc, ${num(element.x, `${element.id}.x`)}, ${num(element.y, `${element.id}.y`)}, ${angleExpression(element)}, ${num(element.length, `${element.id}.length`)}, ${num(element.tailLength ?? 0, `${element.id}.tailLength`)}, ${num(element.width, `${element.id}.width`)}, ${colorToMonkey(element.color)}, ${num(element.capRadius ?? 0, `${element.id}.capRadius`)});`,
      "        }"
    ];
  }

  return [`        // Unsupported element type ${type} for ${element.id}.`];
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
  const body = elements.flatMap(lineForElement).join("\n");
  const sources = usedSources(elements);
  const sourceChecks = sources
    .map((source) => `        if (source.equals(${mcString(source)})) { return true; }`)
    .join("\n");
  const sourceBody = sourceChecks ? `${sourceChecks}\n        return false;` : "        return false;";

  const normalizedDesignSourceLabel = designSourceLabel.split(path.sep).join("/");

  return `// Generated by tools/design/compile-design.js. Edit ${normalizedDesignSourceLabel} instead.

import Toybox.Graphics;
import Toybox.Lang;
import Toybox.Math;
import Toybox.System;
import Toybox.WatchUi;

module FaceDesign {

    function draw(dc as Dc, clockTime as System.ClockTime, data as Dictionary, isAwake as Boolean) as Void {
${body}
        dc.setPenWidth(1);
    }

    function sourceValue(data as Dictionary, source as String) as String {
        var value = data[source];
        if (value == null) {
            return "--";
        }
        return value.toString();
    }

    function wantsSource(source as String) as Boolean {
${sourceBody}
    }

    function drawHourNumerals(dc as Dc, cx as Number, cy as Number, radius as Number, font as FontType, color as Number, mode as String, customNumbers as Array<Number>, justification as Number) as Void {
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
            var angle = Math.toRadians(-90.0 + (normalized * 30.0));
            var x = cx + (radius * Math.cos(angle));
            var y = cy + (radius * Math.sin(angle));
            dc.drawText(x, y, font, hour.toString(), justification);
        }
    }

    function drawIconDataText(dc as Dc, x as Number, y as Number, font as FontType, icon as String, text as String, color as Number, iconColor as Number, iconSize as Number, gap as Number, align as String) as Void {
        var textWidth = dc.getTextWidthInPixels(text, font);
        var totalWidth = iconSize + gap + textWidth;
        var startX = x;

        if (align.equals("center")) {
            startX = x - (totalWidth / 2);
        } else if (align.equals("right")) {
            startX = x - totalWidth;
        }

        drawMetricIcon(dc, icon, startX + (iconSize / 2), y, iconSize, iconColor);
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.drawText(startX + iconSize + gap, y, font, text, Graphics.TEXT_JUSTIFY_LEFT | Graphics.TEXT_JUSTIFY_VCENTER);
    }

    function drawMetricIcon(dc as Dc, icon as String, cx as Number, cy as Number, size as Number, color as Number) as Void {
        dc.setColor(color, Graphics.COLOR_TRANSPARENT);
        dc.setPenWidth(2);

        if (icon.equals("heartRate") || icon.equals("heart")) {
            var half = size / 2;
            var points = new Array<[Numeric, Numeric]>[6];
            points[0] = [cx, cy + half];
            points[1] = [cx - half, cy];
            points[2] = [cx - (half / 2), cy - half];
            points[3] = [cx, cy - (half / 4)];
            points[4] = [cx + (half / 2), cy - half];
            points[5] = [cx + half, cy];
            dc.setColor(color, color);
            dc.fillPolygon(points);
        } else if (icon.equals("battery")) {
            var w = size;
            var h = size / 2;
            dc.drawRectangle(cx - (w / 2), cy - (h / 2), w, h);
            dc.drawLine(cx + (w / 2) + 1, cy - 2, cx + (w / 2) + 1, cy + 2);
        } else if (icon.equals("calories")) {
            dc.drawCircle(cx, cy + 1, size / 3);
            dc.drawLine(cx, cy - (size / 2), cx - (size / 4), cy);
            dc.drawLine(cx, cy - (size / 2), cx + (size / 4), cy);
        } else if (icon.equals("distance")) {
            dc.drawCircle(cx - (size / 4), cy + (size / 4), size / 5);
            dc.drawCircle(cx + (size / 4), cy + (size / 4), size / 5);
            dc.drawLine(cx - (size / 4), cy + (size / 4), cx, cy - (size / 3));
            dc.drawLine(cx + (size / 4), cy + (size / 4), cx, cy - (size / 3));
        } else {
            dc.drawLine(cx - (size / 4), cy + (size / 3), cx, cy - (size / 3));
            dc.drawLine(cx, cy - (size / 3), cx + (size / 4), cy + (size / 3));
            dc.drawLine(cx - (size / 3), cy + (size / 3), cx + (size / 3), cy + (size / 3));
        }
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

    function drawBitmap(dc as Dc, resourceId as ResourceId, x as Number, y as Number, width as Number, height as Number) as Void {
        var bitmap = WatchUi.loadResource(resourceId) as BitmapResource?;
        if (bitmap == null) {
            return;
        }

        var drawX = x;
        var drawY = y;

        if ((width > 0) && (height > 0)) {
            drawX = x - (width / 2);
            drawY = y - (height / 2);
        }

        dc.drawBitmap(drawX, drawY, bitmap);
    }
}
`;
}

function main() {
  const args = parseArgs(process.argv);
  const design = JSON.parse(fs.readFileSync(args.design, "utf8"));
  const designSourceLabel = path.relative(repoRoot, args.design) || args.design;
  const output = generateMonkeyC(design, designSourceLabel);
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, output, "utf8");
  console.log(`Generated ${path.relative(repoRoot, args.out)} from ${path.relative(repoRoot, args.design)}`);
}

if (require.main === module) {
  main();
}
