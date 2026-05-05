const canvas = document.querySelector("#faceCanvas");
const ctx = canvas.getContext("2d");
const partsEl = document.querySelector("#parts");
const statusEl = document.querySelector("#status");
const installButton = document.querySelector("#installButton");
const saveButton = document.querySelector("#saveButton");
const snapshotButton = document.querySelector("#snapshotButton");
const exportButton = document.querySelector("#exportButton");
const languageSelectEl = document.querySelector("#languageSelect");
const snapshotNameEl = document.querySelector("#snapshotName");
const snapshotSelectEl = document.querySelector("#snapshotSelect");
const loadSnapshotButton = document.querySelector("#loadSnapshotButton");
const positionFieldsEl = document.querySelector("#positionFields");
const powerFieldsEl = document.querySelector("#powerFields");
const rotationFieldsEl = document.querySelector("#rotationFields");
const dataFieldsEl = document.querySelector("#dataFields");
const fontFieldsEl = document.querySelector("#fontFields");
const sizeFieldsEl = document.querySelector("#sizeFields");
const colorFieldsEl = document.querySelector("#colorFields");
const moveStepEl = document.querySelector("#moveStep");
const undoMoveButton = document.querySelector("#undoMoveButton");
const paletteEl = document.querySelector("#palette");
const paletteFilterEl = document.querySelector("#paletteFilter");
const enumEditorEl = document.querySelector("#enumEditor");
const saveEnumMappingsButton = document.querySelector("#saveEnumMappingsButton");
const codexProjectFolderEl = document.querySelector("#codexProjectFolder");
const codexPromptEl = document.querySelector("#codexPrompt");
const codexIncludeDesignEl = document.querySelector("#codexIncludeDesign");
const codexCommandEl = document.querySelector("#codexCommand");
const runCodexButton = document.querySelector("#runCodexButton");
const cancelCodexButton = document.querySelector("#cancelCodexButton");
const codexOutputEl = document.querySelector("#codexOutput");
const gridToggleEl = document.querySelector("#gridToggle");
const gridDivisionsEl = document.querySelector("#gridDivisions");
const gridValueEl = document.querySelector("#gridValue");
const snapToggleEl = document.querySelector("#snapToggle");
const aodPreviewToggleEl = document.querySelector("#aodPreviewToggle");
const installDialogEl = document.querySelector("#installDialog");
const installDialogCloseEl = document.querySelector("#installDialogClose");
const installDialogCloseButtonEl = document.querySelector("#installDialogCloseButton");
const installPhaseEl = document.querySelector("#installPhase");
const installOutputEl = document.querySelector("#installOutput");

const I18N = {
  en: {
    appTitle: "Codex Face",
    language: "Language",
    save: "Save",
    snapshot: "Snapshot",
    png: "PNG",
    grid: "Grid",
    divisions: "Divisions",
    snap: "Snap",
    tabParts: "Parts",
    tabAdjust: "Adjust",
    tabSnapshots: "Drafts",
    partsHeading: "Parts",
    positionHeading: "Position",
    dataHeading: "Data",
    fontHeading: "Font",
    sizeHeading: "Size",
    colorHeading: "Color",
    snapshotsHeading: "Snapshots",
    load: "Load",
    loaded: "Loaded",
    noPosition: "No position fields",
    noPart: "No part selected",
    noColor: "No color fields",
    noData: "No data fields",
    noFont: "No font fields",
    noSize: "No size fields",
    lockPart: "Lock part",
    lockedPart: "Locked",
    undoPosition: "Undo Move",
    undoEmpty: "Nothing to undo",
    undoDone: "Move undone",
    saved: "Saved",
    snapshotSaved: "Snapshot",
    snapshotLoaded: "Loaded"
  },
  ja: {
    appTitle: "Codex Face",
    language: "言語",
    save: "保存",
    snapshot: "一時保存",
    png: "PNG",
    grid: "グリッド",
    divisions: "分割",
    snap: "スナップ",
    tabParts: "パーツ",
    tabAdjust: "調整",
    tabSnapshots: "保存案",
    partsHeading: "パーツ",
    positionHeading: "位置",
    dataHeading: "データ",
    fontHeading: "フォント",
    sizeHeading: "サイズ",
    colorHeading: "色",
    snapshotsHeading: "一時保存",
    load: "読み込み",
    loaded: "読み込み済み",
    noPosition: "位置調整なし",
    noPart: "パーツ未選択",
    noColor: "色変更なし",
    noData: "データ設定なし",
    noFont: "フォント設定なし",
    noSize: "サイズ設定なし",
    lockPart: "パーツをロック",
    lockedPart: "ロック中",
    undoPosition: "移動を元に戻す",
    undoEmpty: "元に戻す移動はありません",
    undoDone: "移動を元に戻しました",
    saved: "保存しました",
    snapshotSaved: "一時保存",
    snapshotLoaded: "読み込み済み"
  }
};

const I18N_OVERRIDES = {
  en: {
    tabPalette: "Palette",
    tabEnum: "Enums",
    tabCodex: "Codex",
    paletteHeading: "Part Palette",
    paletteFilter: "filter",
    paletteFilterPlaceholder: "steps, ring, hand",
    paletteNoMatches: "No matching parts",
    enumHeading: "Enum Mappings",
    saveEnumMappings: "Save enum mappings",
    enumMappingsSaved: "Enum mappings saved",
    enumMappingsPath: "Saved to local customization",
    basicParts: "Basic Parts",
    restorePart: "Restore",
    partRestored: "Part restored",
    viewerPart: "Show in viewer only",
    showViewerPart: "Show in viewer",
    hideViewerPart: "Hide in viewer",
    viewerPartShort: "View",
    lockPartShort: "Lock",
    unlockPart: "Unlock part",
    codexHeading: "Codex Request",
    projectFolder: "project folder",
    includeDesign: "Include current face JSON",
    commandPreview: "Command preview",
    installWatch: "Install to Watch",
    aodPreview: "AOD Preview",
    powerHeading: "Screen",
    showOnActive: "Active screen",
    showOnAod: "AOD screen",
    burnInShift: "burn-in shift",
    normalColors: "Active colors",
    aodColors: "AOD colors",
    bothScreens: "Both",
    activeOnly: "Active",
    aodOnly: "AOD",
    paletteAddAod: "Add AOD",
    installDialogTitle: "Install to Watch",
    installStepSave: "Save current face",
    installStepBuild: "Build PRG",
    installStepTransfer: "Transfer to watch",
    installSaving: "Saving current face",
    installBuilding: "Building PRG",
    installTransferring: "Transferring to watch",
    installCompleted: "Installed to watch",
    installFailed: "Install failed",
    installClose: "Close",
    runCodex: "Run Codex",
    cancelCodex: "Cancel",
    codexPromptPlaceholder: "Example: make the hands more stylish and rebuild the preview",
    codexReady: "Codex runner ready",
    codexRunning: "Codex is running",
    codexCompleted: "Codex job completed",
    codexCancelled: "Codex job cancelled",
    promptRequired: "Enter a request first",
    paletteAdd: "Add",
    paletteAdded: "Added",
    deletePart: "Delete part",
    noActiveParts: "No active parts",
    iconVisible: "show icon",
    iconImage: "icon image",
    noIconAssets: "No drawable images",
    iconAuto: "Auto from source",
    valueVisible: "show value",
    rotationHeading: "Rotation",
    rotationDeg: "degrees",
    rotateLeft: "Rotate left 15 degrees",
    rotateRight: "Rotate right 15 degrees",
    noRotation: "No rotation controls",
    partAdded: "Part added",
    partDeleted: "Part deleted",
    hourNumeralMode: "mode",
    hourNumeralCustom: "numbers",
    modeCardinal: "3, 6, 9, 12",
    modeAll: "All numbers",
    modeNone: "None",
    modeCustom: "Custom"
  },
  ja: {
    appTitle: "Codex Face",
    language: "言語",
    save: "保存",
    snapshot: "一時保存",
    png: "PNG",
    grid: "グリッド",
    divisions: "分割",
    snap: "スナップ",
    tabParts: "パーツ",
    tabAdjust: "調整",
    tabPalette: "パレット",
    tabEnum: "Enum",
    tabCodex: "Codex",
    tabSnapshots: "下書き",
    partsHeading: "使用中のパーツ",
    positionHeading: "位置",
    dataHeading: "データ",
    fontHeading: "フォント",
    sizeHeading: "サイズ",
    colorHeading: "色",
    paletteHeading: "パーツパレット",
    paletteFilter: "フィルタ",
    paletteFilterPlaceholder: "steps, ring, hand",
    paletteNoMatches: "一致するパーツはありません",
    enumHeading: "Enum対応",
    saveEnumMappings: "Enum対応を保存",
    enumMappingsSaved: "Enum対応を保存しました",
    enumMappingsPath: "local カスタマイズへ保存",
    basicParts: "基本パーツ",
    restorePart: "復元",
    partRestored: "パーツを復元しました",
    viewerPart: "ビューワー内だけ表示",
    showViewerPart: "ビューワーに表示",
    hideViewerPart: "ビューワーで非表示",
    viewerPartShort: "表示",
    lockPartShort: "ロック",
    unlockPart: "パーツのロックを解除",
    codexHeading: "Codex依頼",
    projectFolder: "プロジェクトフォルダ",
    includeDesign: "現在のフェイスJSONを含める",
    commandPreview: "コマンドプレビュー",
    installWatch: "時計へ出力",
    aodPreview: "\u5e38\u6642\u8868\u793a\u30d7\u30ec\u30d3\u30e5\u30fc",
    powerHeading: "\u8868\u793a\u753b\u9762",
    showOnActive: "\u901a\u5e38\u753b\u9762",
    showOnAod: "\u5e38\u6642\u8868\u793a\u753b\u9762",
    burnInShift: "\u713c\u304d\u4ed8\u304d\u5bfe\u7b56\u3067\u305a\u3089\u3059",
    normalColors: "\u901a\u5e38\u8272",
    aodColors: "\u5e38\u6642\u8868\u793a\u8272",
    bothScreens: "\u4e21\u65b9",
    activeOnly: "\u901a\u5e38",
    aodOnly: "\u5e38\u6642\u8868\u793a",
    paletteAddAod: "\u5e38\u6642\u8868\u793a\u306b\u8ffd\u52a0",
    installDialogTitle: "時計へ出力",
    installStepSave: "現在のフェイスを保存",
    installStepBuild: "PRGをビルド",
    installStepTransfer: "時計へ転送",
    installSaving: "現在のフェイスを保存中",
    installBuilding: "PRGをビルド中",
    installTransferring: "時計へ転送中",
    installCompleted: "時計への出力が完了しました",
    installFailed: "時計への出力に失敗しました",
    installClose: "閉じる",
    runCodex: "Codexを実行",
    cancelCodex: "キャンセル",
    codexPromptPlaceholder: "例: 針をもっとスタイリッシュにして、プレビューを再生成してください",
    codexReady: "Codex実行準備完了",
    codexRunning: "Codex実行中",
    codexCompleted: "Codex実行が完了しました",
    codexCancelled: "Codex実行をキャンセルしました",
    promptRequired: "依頼内容を入力してください",
    snapshotsHeading: "一時保存",
    paletteAdd: "追加",
    paletteAdded: "追加済み",
    deletePart: "パーツを削除",
    load: "読み込み",
    loaded: "読み込み済み",
    noPosition: "位置フィールドはありません",
    noPart: "パーツが選択されていません",
    noColor: "色フィールドはありません",
    noData: "データフィールドはありません",
    noFont: "フォントフィールドはありません",
    noSize: "サイズフィールドはありません",
    noActiveParts: "使用中のパーツはありません",
    iconVisible: "アイコン表示",
    iconImage: "アイコン画像",
    noIconAssets: "画像がありません",
    iconAuto: "source から自動",
    valueVisible: "値を表示",
    rotationHeading: "回転",
    rotationDeg: "角度",
    rotateLeft: "左へ15度回転",
    rotateRight: "右へ15度回転",
    noRotation: "回転調整はありません",
    lockPart: "パーツをロック",
    lockedPart: "ロック中",
    undoPosition: "移動を元に戻す",
    undoEmpty: "元に戻す移動はありません",
    undoDone: "移動を元に戻しました",
    saved: "保存しました",
    snapshotSaved: "一時保存",
    snapshotLoaded: "読み込み済み",
    partAdded: "パーツを追加しました",
    partDeleted: "パーツを削除しました",
    hourNumeralMode: "モード",
    hourNumeralCustom: "数字",
    modeCardinal: "3, 6, 9, 12",
    modeAll: "すべての数字",
    modeNone: "なし",
    modeCustom: "カスタム"
  }
};

for (const [language, messages] of Object.entries(I18N_OVERRIDES)) {
  I18N[language] = { ...(I18N[language] || {}), ...messages };
}

const I18N_LOCAL_RESOURCE_OVERRIDES = {
  en: {
    iconLibrary: "Icon Library",
    iconFile: "icon file",
    iconResourceId: "resource id",
    iconResourceIdPlaceholder: "IconMyWeather",
    uploadIcon: "Add local icon",
    iconUploaded: "Local icon added",
    iconUploadRequired: "Choose an icon file first",
    localIconLocation: "Local icons are saved under codex-face/local/resources/drawables",
    assetSourceLocal: "local",
    assetSourceTemplate: "template"
  },
  ja: {
    iconLibrary: "アイコンライブラリ",
    iconFile: "アイコンファイル",
    iconResourceId: "resource id",
    iconResourceIdPlaceholder: "IconMyWeather",
    uploadIcon: "local アイコンを追加",
    iconUploaded: "local アイコンを追加しました",
    iconUploadRequired: "先にアイコンファイルを選択してください",
    localIconLocation: "local アイコンは codex-face/local/resources/drawables に保存されます",
    assetSourceLocal: "local",
    assetSourceTemplate: "template"
  }
};

for (const [language, messages] of Object.entries(I18N_LOCAL_RESOURCE_OVERRIDES)) {
  I18N[language] = { ...(I18N[language] || {}), ...messages };
}

let currentLanguage = localStorage.getItem("codex-face-language") || (navigator.language.startsWith("ja") ? "ja" : "en");

function t(key) {
  return I18N[currentLanguage]?.[key] || I18N.en[key] || key;
}

function applyLanguage() {
  document.documentElement.lang = currentLanguage;
  languageSelectEl.value = currentLanguage;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  if (design) {
    renderAll();
  }
}

function createIcon(name) {
  const paths = {
    eye: `
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    `,
    eyeOff: `
      <path d="M3 3l18 18"></path>
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"></path>
      <path d="M9.9 5.1A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-2.9 3.8"></path>
      <path d="M6.6 6.6C3.7 8.5 2 12 2 12s3.5 7 10 7a9.8 9.8 0 0 0 4.6-1.1"></path>
    `,
    lock: `
      <rect x="5" y="11" width="14" height="10" rx="2"></rect>
      <path d="M8 11V8a4 4 0 0 1 8 0v3"></path>
    `,
    unlock: `
      <rect x="5" y="11" width="14" height="10" rx="2"></rect>
      <path d="M8 11V8a4 4 0 0 1 7.2-2.4"></path>
    `
  };
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = paths[name] || "";
  return svg;
}

const fonts = {
  xtiny: "12px Segoe UI, Arial, sans-serif",
  tiny: "16px Segoe UI, Arial, sans-serif",
  small: "20px Segoe UI, Arial, sans-serif",
  medium: "30px Segoe UI, Arial, sans-serif",
  large: "44px Segoe UI, Arial, sans-serif",
  numberMild: "52px Segoe UI, Arial, sans-serif",
  numberMedium: "66px Segoe UI, Arial, sans-serif",
  numberHot: "82px Segoe UI, Arial, sans-serif"
};

const fontNames = Object.keys(fonts);

const SIZE_FIELDS_BY_TYPE = {
  bitmap: ["width", "height"],
  ring: ["radius", "strokeWidth"],
  ticks: ["count", "radiusOuter", "majorEvery", "majorLength", "minorLength", "majorWidth", "minorWidth"],
  hand: ["length", "tailLength", "width", "capRadius"],
  iconDataText: ["iconSize", "gap"],
  hourNumerals: ["radius"]
};

const ROTATION_STEP_DEG = 15;
const ROTATION_TYPES = new Set(["bitmap", "ticks", "hand", "text", "dataText", "iconDataText", "hourNumerals"]);
const DEFAULT_ICON_RESOURCES = {
  activeMinutes: "IconActiveMinutes",
  battery: "IconBattery",
  bodyBattery: "IconBodyBattery",
  calories: "IconCalories",
  distance: "IconDistance",
  floors: "IconFloors",
  heartRate: "IconHeart",
  oxygenSaturation: "IconOxygen",
  respiration: "IconRespiration",
  steps: "IconSteps",
  stepGoal: "IconStepGoal",
  stress: "IconStress",
  weather: "IconWeather"
};

let enumMappings = normalizeEnumMappings({});
let ENUM_VALUE_MAPS = enumMappings.enums;
let ENUM_ICON_RESOURCES = enumMappings.iconResources;
let WEATHER_CONDITION_SOURCES = new Set();
let enumMappingsPath = "";
let enumMappingsIsLocal = false;

function normalizeEnumMappings(raw) {
  const parsed = raw && typeof raw === "object" ? raw : {};
  const enums = Array.isArray(parsed.enums) ? parsed.enums : [];
  return {
    version: parsed.version || 1,
    iconResources: parsed.iconResources && typeof parsed.iconResources === "object" ? parsed.iconResources : {},
    enums: enums.map((map) => ({
      ...map,
      sources: Array.isArray(map.sources) ? map.sources : [],
      entries: Array.isArray(map.entries) ? map.entries : (Array.isArray(map.values) ? map.values : [])
    }))
  };
}

function setEnumMappings(raw) {
  enumMappings = normalizeEnumMappings(raw);
  ENUM_VALUE_MAPS = enumMappings.enums;
  ENUM_ICON_RESOURCES = enumMappings.iconResources;
  WEATHER_CONDITION_SOURCES = new Set(sourcesForEnum("weatherCondition"));
}

function sourcesForEnum(enumId) {
  return enumMappings.enums.find((map) => map.id === enumId)?.sources || [];
}

function enumMapForSource(source) {
  return ENUM_VALUE_MAPS.find((map) => (map.sources || []).includes(source || "")) || null;
}

function enumMapHasIcons(map) {
  return (map?.entries || []).some((entry) => entry.icon || entry.resourceId);
}

function enumEntryMap(entries, key) {
  const map = {};
  for (const entry of entries || []) {
    for (const value of entry.values || []) {
      map[value] = entry[key];
    }
  }
  return map;
}

function enumMapValue(map, value) {
  if (value === null || value === undefined) {
    return null;
  }
  const text = String(value);
  return map[text] || map[text.toUpperCase()] || null;
}

function enumEntryForValue(entries, value) {
  if (value === null || value === undefined) {
    return null;
  }
  const text = String(value);
  const upper = text.toUpperCase();
  return (entries || []).find((entry) => (entry.values || []).some((candidate) => candidate === text || String(candidate).toUpperCase() === upper)) || null;
}

function enumDisplayValue(source, value) {
  if (value === null || value === undefined || value === "--") {
    return "--";
  }
  const map = enumMapForSource(source);
  const entry = map ? enumEntryForValue(map.entries, value) : null;
  return entry ? entry.label : String(value);
}

function dynamicIconForSourceValue(source, value, fallbackIcon) {
  const map = enumMapForSource(source);
  if (!enumMapHasIcons(map)) {
    return fallbackIcon;
  }
  return enumEntryForValue(map.entries, value)?.icon || fallbackIcon;
}

function dynamicIconAssetForSourceValue(source, value) {
  const map = enumMapForSource(source);
  if (!enumMapHasIcons(map)) {
    return null;
  }
  const entry = enumEntryForValue(map.entries, value);
  const resourceId = entry?.resourceId || ENUM_ICON_RESOURCES[entry?.icon];
  return resourceId ? iconAssets().find((asset) => asset.resourceId === resourceId) || null : null;
}

function serializedEnumMappings() {
  return {
    version: enumMappings.version || 1,
    iconResources: { ...ENUM_ICON_RESOURCES },
    enums: enumMappings.enums.map((map) => ({
      ...map,
      entries: (map.entries || []).map((entry) => ({ ...entry, values: [...(entry.values || [])] }))
    }))
  };
}

const BASIC_PART_TEMPLATES = [
  {
    id: "outer-ring-shadow",
    type: "ring",
    visible: true,
    zIndex: 10,
    x: 227,
    y: 227,
    radius: 218,
    strokeWidth: 5,
    color: "#18202b",
    aodHidden: true
  },
  {
    id: "outer-ring-accent",
    type: "ring",
    visible: true,
    zIndex: 11,
    x: 227,
    y: 227,
    radius: 211,
    strokeWidth: 3,
    color: "#00d1b2",
    aodHidden: true
  },
  {
    id: "minute-ticks",
    type: "ticks",
    visible: true,
    zIndex: 20,
    x: 227,
    y: 227,
    count: 60,
    radiusOuter: 225,
    majorEvery: 5,
    majorLength: 26,
    minorLength: 13,
    majorWidth: 4,
    minorWidth: 2,
    majorColor: "#f4f7fb",
    minorColor: "#3d4a58",
    startAngleDeg: -90,
    aodHidden: true
  },
  {
    id: "hour-numerals",
    type: "hourNumerals",
    visible: true,
    zIndex: 30,
    x: 227,
    y: 227,
    mode: "cardinal",
    numbers: [3, 6, 9, 12],
    radius: 165,
    font: "medium",
    color: "#f4f7fb",
    align: "center",
    valign: "middle",
    aodHidden: true
  },
  {
    id: "hour-hand",
    type: "hand",
    visible: true,
    zIndex: 50,
    x: 227,
    y: 227,
    source: "hour",
    length: 92,
    tailLength: 18,
    width: 16,
    color: "#f4f7fb",
    angleOffsetDeg: 0,
    capRadius: 0,
    aodHidden: true
  },
  {
    id: "minute-hand",
    type: "hand",
    visible: true,
    zIndex: 51,
    x: 227,
    y: 227,
    source: "minute",
    length: 144,
    tailLength: 24,
    width: 10,
    color: "#cdd6e1",
    angleOffsetDeg: 0,
    capRadius: 0,
    aodHidden: true
  },
  {
    id: "second-hand",
    type: "hand",
    visible: true,
    zIndex: 52,
    x: 227,
    y: 227,
    source: "second",
    length: 162,
    tailLength: 32,
    width: 4,
    color: "#ff5a5f",
    angleOffsetDeg: 0,
    capRadius: 0,
    activeOnly: true,
    aodHidden: true
  },
  {
    id: "center-cap",
    type: "ring",
    visible: true,
    zIndex: 60,
    x: 227,
    y: 227,
    radius: 10,
    strokeWidth: 10,
    color: "#f4f7fb",
    aodHidden: true
  },
  {
    id: "center-accent",
    type: "ring",
    visible: true,
    zIndex: 61,
    x: 227,
    y: 227,
    radius: 4,
    strokeWidth: 4,
    color: "#05080c",
    aodHidden: true
  }
];

const DATA_SOURCE_GROUPS = [
  {
    label: "Time",
    sources: ["time", "date", "dateEn", "dateJa", "weekday", "weekdayEn", "weekdayJa", "dateWeekEn", "dateWeekJa"]
  },
  {
    label: "System",
    sources: [
      "battery",
      "batteryInDays",
      "charging",
      "solarIntensity",
      "freeMemoryKb",
      "usedMemoryKb",
      "totalMemoryKb",
      "vibrateOn",
      "tonesOn",
      "phoneConnected",
      "is24Hour",
      "distanceUnits",
      "paceUnits",
      "elevationUnits",
      "weightUnits",
      "heightUnits",
      "temperatureUnits",
      "alarmCount",
      "notificationCount",
      "activityTrackingOn",
      "doNotDisturb",
      "screenShape",
      "screenWidth",
      "screenHeight",
      "isTouchScreen",
      "inputButtons",
      "partNumber",
      "firmwareVersion",
      "monkeyVersion",
      "connectionAvailable",
      "firstDayOfWeek",
      "requiresBurnInProtection",
      "systemLanguage",
      "isGlanceModeEnabled",
      "isNightModeEnabled",
      "isEnhancedReadabilityModeEnabled",
      "fontScale",
      "phoneOperatingSystem"
    ]
  },
  {
    label: "Activity",
    sources: [
      "steps",
      "stepGoal",
      "calories",
      "distance",
      "floors",
      "floorsClimbed",
      "floorsClimbedGoal",
      "floorsDescended",
      "metersClimbed",
      "metersDescended",
      "moveBarLevel",
      "activeMinutes",
      "activeMinutesDay",
      "activeMinutesDayModerate",
      "activeMinutesDayVigorous",
      "activeMinutesWeek",
      "activeMinutesWeekModerate",
      "activeMinutesWeekVigorous",
      "activeMinutesWeekGoal",
      "stress",
      "respiration",
      "timeToRecovery",
      "pushes",
      "pushGoal",
      "pushDistance"
    ]
  },
  {
    label: "Health",
    sources: ["heartRate", "bodyBattery", "oxygenSaturation", "elevation", "pressure", "temperature"]
  },
  {
    label: "Profile",
    sources: [
      "activityClass",
      "averageRestingHeartRate",
      "birthYear",
      "gender",
      "height",
      "restingHeartRate",
      "runningStepLength",
      "sleepTime",
      "vo2maxCycling",
      "vo2maxRunning",
      "wakeTime",
      "walkingStepLength",
      "weight",
      "functionalThresholdPower"
    ]
  },
  {
    label: "Weather",
    sources: [
      "weatherTemperature",
      "weatherFeelsLike",
      "weatherHigh",
      "weatherLow",
      "weatherHumidity",
      "weatherPrecipitationChance",
      "weatherWindSpeed",
      "weatherWindBearing",
      "weatherPressure",
      "weatherUvIndex",
      "weatherCloudCover",
      "weatherDewPoint",
      "weatherVisibility",
      "weatherCondition",
      "weatherObservationTime",
      "weatherDaily0Time",
      "weatherDaily0High",
      "weatherDaily0Low",
      "weatherDaily0PrecipitationChance",
      "weatherDaily0Condition",
      "weatherDaily1Time",
      "weatherDaily1High",
      "weatherDaily1Low",
      "weatherDaily1PrecipitationChance",
      "weatherDaily1Condition",
      "weatherDaily2Time",
      "weatherDaily2High",
      "weatherDaily2Low",
      "weatherDaily2PrecipitationChance",
      "weatherDaily2Condition",
      "weatherDaily3Time",
      "weatherDaily3High",
      "weatherDaily3Low",
      "weatherDaily3PrecipitationChance",
      "weatherDaily3Condition",
      "weatherHourly0Time",
      "weatherHourly0Temperature",
      "weatherHourly0PrecipitationChance",
      "weatherHourly0Condition",
      "weatherHourly0Humidity",
      "weatherHourly0WindSpeed",
      "weatherHourly0WindBearing",
      "weatherHourly0CloudCover",
      "weatherHourly0DewPoint",
      "weatherHourly0UvIndex",
      "weatherHourly1Time",
      "weatherHourly1Temperature",
      "weatherHourly1PrecipitationChance",
      "weatherHourly1Condition",
      "weatherHourly1Humidity",
      "weatherHourly1WindSpeed",
      "weatherHourly1WindBearing",
      "weatherHourly1CloudCover",
      "weatherHourly1DewPoint",
      "weatherHourly1UvIndex",
      "weatherHourly2Time",
      "weatherHourly2Temperature",
      "weatherHourly2PrecipitationChance",
      "weatherHourly2Condition",
      "weatherHourly2Humidity",
      "weatherHourly2WindSpeed",
      "weatherHourly2WindBearing",
      "weatherHourly2CloudCover",
      "weatherHourly2DewPoint",
      "weatherHourly2UvIndex",
      "weatherHourly3Time",
      "weatherHourly3Temperature",
      "weatherHourly3PrecipitationChance",
      "weatherHourly3Condition",
      "weatherHourly3Humidity",
      "weatherHourly3WindSpeed",
      "weatherHourly3WindBearing",
      "weatherHourly3CloudCover",
      "weatherHourly3DewPoint",
      "weatherHourly3UvIndex"
    ]
  },
  {
    label: "Complications",
    sources: [
      "complicationBattery",
      "complicationSteps",
      "complicationCalories",
      "complicationFloorsClimbed",
      "complicationIntensityMinutes",
      "complicationDate",
      "complicationWeekdayMonthday",
      "complicationCurrentWeather",
      "complicationForecastWeather1Day",
      "complicationForecastWeather2Day",
      "complicationForecastWeather3Day",
      "complicationCalendarEvents",
      "complicationSunrise",
      "complicationSunset",
      "complicationAltitude",
      "complicationSeaLevelPressure",
      "complicationNotificationCount",
      "complicationHeartRate",
      "complicationWeeklyRunDistance",
      "complicationWeeklyBikeDistance",
      "complicationRecoveryTime",
      "complicationStress",
      "complicationBodyBattery",
      "complicationVo2maxRun",
      "complicationVo2maxBike",
      "complicationTrainingStatus",
      "complicationRacePredictor5k",
      "complicationRacePredictor10k",
      "complicationRacePredictorHalfMarathon",
      "complicationRacePredictorMarathon",
      "complicationRacePacePredictor5k",
      "complicationRacePacePredictor10k",
      "complicationRacePacePredictorHalfMarathon",
      "complicationRacePacePredictorMarathon",
      "complicationPulseOx",
      "complicationRespirationRate",
      "complicationSolarInput",
      "complicationCurrentTemperature",
      "complicationHighLowTemperature",
      "complicationWheelchairPushes",
      "complicationLastGolfRoundScore"
    ]
  }
];

let design = null;
let selectedId = null;
let assets = [];
let assetImages = new Map();
let drag = null;
let undoStack = [];
let codexPollTimer = null;
let activeCodexJobId = null;
let installPollTimer = null;
let activeInstallJobId = null;
let viewerHiddenIds = new Set();
const UNDO_LIMIT = 100;
const CODEX_PROJECT_FOLDER_KEY = "codex-face-project-folder";

function setStatus(message) {
  statusEl.textContent = message;
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const text = await response.text();
  const json = text ? JSON.parse(text) : {};
  if (!response.ok) {
    throw new Error(json.error || response.statusText);
  }
  return json;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("Failed to read icon file."));
    reader.readAsDataURL(file);
  });
}

function pascalCase(value) {
  return String(value || "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part) => `${part.slice(0, 1).toUpperCase()}${part.slice(1)}`)
    .join("");
}

function resourceIdCandidateFromFilename(filename) {
  const stem = String(filename || "custom")
    .replace(/\.[^.]+$/u, "")
    .replace(/^[.-]+/, "");
  return `Icon${pascalCase(stem) || "Custom"}`;
}

async function reloadAssets() {
  const assetResponse = await requestJson("/api/assets");
  assets = assetResponse.assets || [];
  await preloadAssets();
}

function showInstallDialog() {
  if (installDialogEl.showModal && !installDialogEl.open) {
    installDialogEl.showModal();
  } else {
    installDialogEl.setAttribute("open", "");
  }
}

function closeInstallDialog() {
  if (installDialogEl.close && installDialogEl.open) {
    installDialogEl.close();
  } else {
    installDialogEl.removeAttribute("open");
  }
}

function setInstallRunning(isRunning) {
  installButton.disabled = isRunning;
  installDialogCloseEl.disabled = isRunning;
  installDialogCloseButtonEl.disabled = isRunning;
}

function installPhaseText(job) {
  if (job.status === "completed") {
    return t("installCompleted");
  }
  if (job.status === "failed") {
    return `${t("installFailed")}: ${job.error || ""}`.trim();
  }
  const phaseKeys = {
    saving: "installSaving",
    building: "installBuilding",
    transferring: "installTransferring"
  };
  return t(phaseKeys[job.phase] || "installSaving");
}

function renderInstallSteps(job) {
  const steps = ["saving", "building", "transferring"];
  const activeIndex = steps.indexOf(job.phase);
  document.querySelectorAll("[data-install-step]").forEach((element) => {
    const stepIndex = steps.indexOf(element.dataset.installStep);
    element.classList.remove("active", "done", "failed");
    if (job.status === "completed") {
      element.classList.add("done");
    } else if (job.status === "failed") {
      if (stepIndex < activeIndex) {
        element.classList.add("done");
      } else if (stepIndex === activeIndex || activeIndex === -1) {
        element.classList.add("failed");
      }
    } else if (stepIndex < activeIndex) {
      element.classList.add("done");
    } else if (stepIndex === activeIndex) {
      element.classList.add("active");
    }
  });
}

function renderInstallJob(job) {
  installPhaseEl.textContent = installPhaseText(job);
  installOutputEl.textContent = job.output || "";
  installOutputEl.scrollTop = installOutputEl.scrollHeight;
  renderInstallSteps(job);
  setInstallRunning(job.status === "running");
}

function startInstallPolling(jobId) {
  window.clearInterval(installPollTimer);
  installPollTimer = window.setInterval(() => pollInstallJob(jobId), 900);
}

async function pollInstallJob(jobId) {
  try {
    const response = await requestJson(`/api/watch/install/jobs/${encodeURIComponent(jobId)}`);
    renderInstallJob(response.job);
    if (response.job.status !== "running") {
      window.clearInterval(installPollTimer);
      installPollTimer = null;
      activeInstallJobId = null;
      setStatus(response.job.status === "completed" ? t("installCompleted") : installPhaseText(response.job));
    }
  } catch (error) {
    window.clearInterval(installPollTimer);
    installPollTimer = null;
    activeInstallJobId = null;
    setInstallRunning(false);
    installPhaseEl.textContent = `${t("installFailed")}: ${error.message}`;
    setStatus(error.message);
  }
}

async function load() {
  applyLanguage();
  await reloadDesignState();
  await loadCodexInfo();
  renderAll();
  setStatus(t("loaded"));
}

async function reloadDesignState() {
  await loadEnumMappings();
  design = await requestJson("/api/design");
  normalizeWeatherConditionParts();
  selectedId = firstSelectablePart()?.id || null;
  undoStack = [];
  await reloadAssets();
  await loadSnapshotList();
}

async function loadEnumMappings() {
  const response = await requestJson("/api/enum-mappings");
  setEnumMappings(response.enumMappings || {});
  enumMappingsPath = response.path || "";
  enumMappingsIsLocal = response.isLocal === true;
}

async function preloadAssets() {
  assetImages = new Map();
  await Promise.all(assets.map((asset) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      assetImages.set(asset.filename, img);
      resolve();
    };
    img.onerror = () => resolve();
    img.src = asset.url;
  })));
}

function iconAssets() {
  return assets.filter((asset) => asset.resourceId);
}

async function uploadLocalIcon(fileInput, resourceInput) {
  const file = fileInput.files?.[0] || null;
  if (!file) {
    setStatus(t("iconUploadRequired"));
    return;
  }
  const dataUrl = await readFileAsDataUrl(file);
  const result = await requestJson("/api/assets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filename: file.name,
      resourceId: resourceInput.value.trim(),
      dataUrl
    })
  });
  assets = result.assets || assets;
  await preloadAssets();
  renderAll();
  setStatus(`${t("iconUploaded")}: ${result.asset.resourceId}`);
}

function normalizeWeatherConditionParts() {
  if (!design?.elements) {
    return;
  }
  for (const element of design.elements) {
    if (!WEATHER_CONDITION_SOURCES.has(element.source) || !(element.type === "dataText" || element.type === "iconDataText")) {
      continue;
    }
    element.type = "iconDataText";
    if (element.iconVisible === undefined) {
      element.iconVisible = true;
    }
    if (!element.icon && !element.iconFilename && !element.iconResourceId) {
      element.icon = iconForSource(element.source);
    }
    element.iconColor = element.iconColor || element.color;
    if (!Number.isFinite(Number(element.iconSize)) || Number(element.iconSize) < 20) {
      element.iconSize = 24;
    }
    if (!Number.isFinite(Number(element.gap))) {
      element.gap = 5;
    }
    if (element.valueVisible !== true) {
      element.valueVisible = false;
    }
  }
}

function defaultIconResourceForSource(source) {
  if (WEATHER_CONDITION_SOURCES.has(source)) {
    return null;
  }
  if (source === "steps" || source === "complicationSteps") {
    return DEFAULT_ICON_RESOURCES.steps;
  }
  if (source === "stepGoal") {
    return DEFAULT_ICON_RESOURCES.stepGoal;
  }
  if (source === "heartRate" || source === "complicationHeartRate") {
    return DEFAULT_ICON_RESOURCES.heartRate;
  }
  if (source === "battery" || source === "batteryInDays" || source === "complicationBattery") {
    return DEFAULT_ICON_RESOURCES.battery;
  }
  if (source === "calories" || source === "complicationCalories") {
    return DEFAULT_ICON_RESOURCES.calories;
  }
  if (source === "distance" || source === "complicationWeeklyRunDistance" || source === "complicationWeeklyBikeDistance") {
    return DEFAULT_ICON_RESOURCES.distance;
  }
  if (source === "floors" || source === "floorsClimbed" || source === "complicationFloorsClimbed") {
    return DEFAULT_ICON_RESOURCES.floors;
  }
  if (source === "activeMinutes" || source === "complicationIntensityMinutes") {
    return DEFAULT_ICON_RESOURCES.activeMinutes;
  }
  if (source === "stress" || source === "complicationStress") {
    return DEFAULT_ICON_RESOURCES.stress;
  }
  if (source === "respiration" || source === "complicationRespirationRate") {
    return DEFAULT_ICON_RESOURCES.respiration;
  }
  if (source === "bodyBattery" || source === "complicationBodyBattery") {
    return DEFAULT_ICON_RESOURCES.bodyBattery;
  }
  if (source === "oxygenSaturation" || source === "complicationPulseOx") {
    return DEFAULT_ICON_RESOURCES.oxygenSaturation;
  }
  if (source.startsWith("weather") || source.startsWith("complicationCurrentWeather") || source.startsWith("complicationForecastWeather")) {
    return DEFAULT_ICON_RESOURCES.weather;
  }
  return DEFAULT_ICON_RESOURCES.steps;
}

function defaultIconAsset(source) {
  const resourceId = defaultIconResourceForSource(source || "");
  return resourceId ? iconAssets().find((asset) => asset.resourceId === resourceId) || null : null;
}

function iconAssetForElement(element) {
  if (!element || element.iconVisible === false) {
    return null;
  }
  return iconAssets().find((asset) => (
    (element.iconFilename && asset.filename === element.iconFilename) ||
    (element.iconResourceId && asset.resourceId === element.iconResourceId)
  )) || null;
}

function setIconAsset(element, asset) {
  if (!element || !asset) {
    return;
  }
  element.iconFilename = asset.filename;
  element.iconResourceId = asset.resourceId;
  delete element.icon;
}

function assignDefaultIconAsset(element, source = element?.source) {
  const fallback = defaultIconAsset(source);
  if (fallback) {
    setIconAsset(element, fallback);
  }
  return fallback;
}

function ensureIconAsset(element) {
  if (!element || element.type !== "iconDataText" || element.iconVisible === false) {
    return null;
  }
  const selected = iconAssetForElement(element);
  if (selected) {
    return selected;
  }
  return assignDefaultIconAsset(element);
}

async function loadSnapshotList() {
  const response = await requestJson("/api/snapshots");
  snapshotSelectEl.innerHTML = "";
  for (const snapshot of response.snapshots || []) {
    const option = document.createElement("option");
    option.value = snapshot.name;
    option.textContent = snapshot.name;
    snapshotSelectEl.append(option);
  }
}

async function loadCodexInfo() {
  if (!codexProjectFolderEl) {
    return;
  }
  try {
    const response = await requestJson("/api/codex/info");
    const savedFolder = localStorage.getItem(CODEX_PROJECT_FOLDER_KEY);
    const defaultFolder = response.defaultProjectFolder || "";
    const allowedRoot = (response.allowedProjectRoot || defaultFolder).replace(/[\\/]+$/, "").toLowerCase();
    const normalizedSaved = (savedFolder || "").replace(/[\\/]+$/, "").toLowerCase();
    codexProjectFolderEl.value = normalizedSaved === allowedRoot ? savedFolder : defaultFolder;
    codexProjectFolderEl.readOnly = true;
    localStorage.setItem(CODEX_PROJECT_FOLDER_KEY, codexProjectFolderEl.value);
    updateCodexCommandPreview();
    if (response.activeJob?.status === "running") {
      activeCodexJobId = response.activeJob.id;
      renderCodexJob(response.activeJob);
      startCodexPolling(activeCodexJobId);
    } else {
      codexOutputEl.textContent = t("codexReady");
    }
  } catch (error) {
    codexOutputEl.textContent = error.message;
  }
}

function commandForProjectFolder(projectFolder) {
  return `codex --ask-for-approval never exec -C "${projectFolder || ""}" --sandbox workspace-write -`;
}

function updateCodexCommandPreview() {
  if (!codexCommandEl) {
    return;
  }
  codexCommandEl.textContent = commandForProjectFolder(codexProjectFolderEl.value.trim());
}

function setCodexRunning(isRunning) {
  runCodexButton.disabled = isRunning;
  cancelCodexButton.disabled = !isRunning;
}

function renderCodexJob(job) {
  const output = [
    `${job.status.toUpperCase()} ${job.id}`,
    job.command,
    job.logFile ? `[log]\n${job.logFile}` : "",
    "",
    job.stdout || "",
    job.stderr ? `\n[stderr]\n${job.stderr}` : "",
    job.error ? `\n[error]\n${job.error}` : ""
  ].join("\n").trim();
  codexOutputEl.textContent = output;
  codexOutputEl.scrollTop = codexOutputEl.scrollHeight;
  setCodexRunning(job.status === "running");
}

function startCodexPolling(jobId) {
  window.clearInterval(codexPollTimer);
  codexPollTimer = window.setInterval(() => pollCodexJob(jobId), 1200);
}

async function pollCodexJob(jobId) {
  try {
    const response = await requestJson(`/api/codex/jobs/${encodeURIComponent(jobId)}`);
    renderCodexJob(response.job);
    if (response.job.status !== "running") {
      window.clearInterval(codexPollTimer);
      codexPollTimer = null;
      activeCodexJobId = null;
      if (response.job.status === "completed") {
        await reloadDesignState();
        renderAll();
        setStatus(t("codexCompleted"));
      } else if (response.job.status === "cancelled") {
        setStatus(t("codexCancelled"));
      } else {
        setStatus(response.job.error || response.job.stderr || response.job.status);
      }
    }
  } catch (error) {
    window.clearInterval(codexPollTimer);
    codexPollTimer = null;
    setCodexRunning(false);
    codexOutputEl.textContent = error.message;
  }
}

function firstSelectablePart() {
  return design.elements.find((element) => element.type !== "background" && element.locked !== true) || null;
}

function sortedElements() {
  return [...design.elements].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
}

function visibleParts() {
  return [...design.elements].sort((a, b) => (b.zIndex ?? 0) - (a.zIndex ?? 0));
}

function isViewerVisible(element) {
  return element.visible !== false && !viewerHiddenIds.has(element.id);
}

function isAwakePreview() {
  return aodPreviewToggleEl?.checked !== true;
}

function isElementActiveVisible(element) {
  return element.aodOnly !== true && element.sleepOnly !== true;
}

function isElementAodVisible(element) {
  return element.activeOnly !== true
    && element.awakeOnly !== true
    && element.aodHidden !== true
    && element.sleepHidden !== true;
}

function isPowerVisible(element) {
  if (isAwakePreview()) {
    return isElementActiveVisible(element);
  }
  return isElementAodVisible(element);
}

function setElementActiveVisible(element, visible) {
  if (visible) {
    delete element.aodOnly;
    delete element.sleepOnly;
    return;
  }
  element.aodOnly = true;
  delete element.activeOnly;
  delete element.awakeOnly;
  delete element.aodHidden;
  delete element.sleepHidden;
}

function setElementAodVisible(element, visible) {
  if (visible) {
    delete element.activeOnly;
    delete element.awakeOnly;
    delete element.aodHidden;
    delete element.sleepHidden;
    return;
  }
  element.aodHidden = true;
  delete element.aodOnly;
  delete element.sleepOnly;
}

function aodConfig() {
  return design?.aod && typeof design.aod === "object" ? design.aod : {};
}

function sampleRequiresBurnInProtection() {
  const value = design.sample?.requiresBurnInProtection;
  if (value === true) {
    return true;
  }
  const text = String(value || "").toUpperCase();
  return text === "YES" || text === "TRUE" || text === "1";
}

function aodOffset() {
  const amount = Math.max(0, Math.round(Number(aodConfig().burnInShiftPixels || 0)));
  if (isAwakePreview() || amount <= 0 || !sampleRequiresBurnInProtection()) {
    return { x: 0, y: 0 };
  }
  const minute = sampleTime().min;
  const index = minute % 9;
  const points = [
    [-1, -1],
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [0, 0]
  ];
  return {
    x: points[index][0] * amount,
    y: points[index][1] * amount
  };
}

function elementPoint(element) {
  const offset = element.aodNoShift === true ? { x: 0, y: 0 } : aodOffset();
  return {
    x: Number(element.x || 0) + offset.x,
    y: Number(element.y || 0) + offset.y
  };
}

function elementColor(element, key = "color", fallback = "#fff") {
  if (!isAwakePreview()) {
    const directKey = `aod${key.slice(0, 1).toUpperCase()}${key.slice(1)}`;
    if (typeof element[directKey] === "string") {
      return element[directKey];
    }
    if (key === "color" && typeof element.aodColor === "string") {
      return element.aodColor;
    }
    if (element.type === "background" && typeof aodConfig().background === "string") {
      return aodConfig().background;
    }
    if (typeof aodConfig().color === "string") {
      return aodConfig().color;
    }
  }
  return element[key] || fallback;
}

function defaultAodColor(element, key, fallback = "#ffffff") {
  const directKey = aodColorFieldKey(key);
  if (typeof element[directKey] === "string") {
    return element[directKey];
  }
  if (element.type === "background" && typeof aodConfig().background === "string") {
    return aodConfig().background;
  }
  if (typeof aodConfig().color === "string") {
    return aodConfig().color;
  }
  return element[key] || fallback;
}

function sampleTime() {
  const parts = String(design.sample?.time || "10:08:37").split(":").map((value) => Number(value));
  return {
    hour: Number.isFinite(parts[0]) ? parts[0] : 10,
    min: Number.isFinite(parts[1]) ? parts[1] : 8,
    sec: isAwakePreview() ? (Number.isFinite(parts[2]) ? parts[2] : 37) : 0
  };
}

function degToRad(deg) {
  return deg * Math.PI / 180;
}

function angleForHand(element) {
  const time = sampleTime();
  const offset = degToRad(Number(element.angleOffsetDeg || 0));
  if (element.source === "hour") {
    return ((((time.hour % 12) * 60) + time.min) / 720) * Math.PI * 2 + offset;
  }
  if (element.source === "minute") {
    return ((time.min + (time.sec / 60)) / 60) * Math.PI * 2 + offset;
  }
  if (element.source === "second") {
    return (time.sec / 60) * Math.PI * 2 + offset;
  }
  return degToRad(Number(element.angleDeg || 0)) + offset;
}

function snapRotation(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    return 0;
  }
  return Math.round(numeric / ROTATION_STEP_DEG) * ROTATION_STEP_DEG;
}

function rotationTarget(element) {
  if (!element || !ROTATION_TYPES.has(element.type)) {
    return null;
  }
  if (element.type === "hand") {
    return { key: "angleOffsetDeg", defaultValue: 0 };
  }
  if (element.type === "ticks") {
    return { key: "startAngleDeg", defaultValue: -90 };
  }
  return { key: "rotationDeg", defaultValue: 0 };
}

function rotationValue(element) {
  const target = rotationTarget(element);
  if (!target) {
    return 0;
  }
  return snapRotation(element[target.key] ?? target.defaultValue);
}

function setRotationValue(element, value) {
  const target = rotationTarget(element);
  if (!target) {
    return 0;
  }
  const next = snapRotation(value);
  if (target.key === "rotationDeg" && next === target.defaultValue) {
    delete element[target.key];
  } else {
    element[target.key] = next;
  }
  return next;
}

function drawWithRotation(element, draw) {
  const rotation = rotationValue(element);
  if (rotation === 0 || !("x" in element) || !("y" in element)) {
    draw();
    return;
  }
  const point = elementPoint(element);
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.rotate(degToRad(rotation));
  ctx.translate(-point.x, -point.y);
  draw();
  ctx.restore();
}

function renderAll() {
  renderCanvas();
  renderParts();
  renderPosition();
  renderPower();
  renderRotation();
  renderData();
  renderFonts();
  renderSizes();
  renderColors();
  renderPalette();
  renderEnumEditor();
  updateUndoButton();
}

function renderCanvas() {
  const { width, height } = design.device;
  canvas.width = width;
  canvas.height = height;
  canvas.classList.toggle("aod-preview", !isAwakePreview());
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, Math.min(width, height) / 2, 0, Math.PI * 2);
  ctx.clip();

  for (const element of sortedElements()) {
    if (!isViewerVisible(element) || !isPowerVisible(element)) {
      continue;
    }
    drawElement(element);
  }

  if (gridToggleEl.checked) {
    drawGrid();
  }
  ctx.restore();

  const selected = getSelected();
  if (selected && isViewerVisible(selected) && isPowerVisible(selected)) {
    drawSelection(selected);
  }
}

function drawElement(element) {
  if (element.type === "background") {
    ctx.fillStyle = elementColor(element, "color", design.theme.background || "#000");
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (element.type === "bitmap") {
    drawWithRotation(element, () => drawBitmapElement(element));
  } else if (element.type === "ring") {
    const point = elementPoint(element);
    ctx.strokeStyle = elementColor(element);
    ctx.lineWidth = Number(element.strokeWidth || 1);
    ctx.beginPath();
    ctx.arc(point.x, point.y, Number(element.radius || 0), 0, Math.PI * 2);
    ctx.stroke();
  } else if (element.type === "ticks") {
    drawTicks(element);
  } else if (element.type === "hand") {
    drawHand(element);
  } else if (element.type === "hourNumerals") {
    drawWithRotation(element, () => drawHourNumerals(element));
  } else if (element.type === "text" || element.type === "dataText") {
    drawWithRotation(element, () => drawText(element));
  } else if (element.type === "iconDataText") {
    drawWithRotation(element, () => drawIconDataText(element));
  }
}

function drawBitmapElement(element) {
  const image = assetImages.get(element.filename);
  if (!image) {
    return;
  }
  const point = elementPoint(element);
  const width = Number(element.width || image.naturalWidth || 64);
  const height = Number(element.height || image.naturalHeight || 64);
  ctx.drawImage(image, point.x - width / 2, point.y - height / 2, width, height);
}

function drawGrid() {
  const divisions = Number(gridDivisionsEl.value || 8);
  const { width, height } = design.device;
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 6]);
  for (let i = 1; i < divisions; i += 1) {
    const x = Math.round((width / divisions) * i) + 0.5;
    const y = Math.round((height / divisions) * i) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(0, 209, 178, 0.34)";
  ctx.beginPath();
  ctx.moveTo(width / 2 + 0.5, 0);
  ctx.lineTo(width / 2 + 0.5, height);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, height / 2 + 0.5);
  ctx.lineTo(width, height / 2 + 0.5);
  ctx.stroke();
  ctx.restore();
}

function drawTicks(element) {
  const count = Number(element.count || 60);
  const majorEvery = Number(element.majorEvery || 5);
  const start = Number(element.startAngleDeg || -90);
  const point = elementPoint(element);
  for (let i = 0; i < count; i += 1) {
    const isMajor = i % majorEvery === 0;
    const length = Number(isMajor ? element.majorLength : element.minorLength);
    const radiusOuter = Number(element.radiusOuter || 200);
    const angle = degToRad(start + (360 / count) * i);
    ctx.strokeStyle = isMajor ? elementColor(element, "majorColor", "#fff") : elementColor(element, "minorColor", "#777");
    ctx.lineWidth = Number(isMajor ? element.majorWidth : element.minorWidth);
    ctx.beginPath();
    ctx.moveTo(point.x + (radiusOuter - length) * Math.cos(angle), point.y + (radiusOuter - length) * Math.sin(angle));
    ctx.lineTo(point.x + radiusOuter * Math.cos(angle), point.y + radiusOuter * Math.sin(angle));
    ctx.stroke();
  }
}

function drawHand(element) {
  const angle = angleForHand(element);
  const point = elementPoint(element);
  const cx = point.x;
  const cy = point.y;
  const half = Number(element.width || 4) / 2;
  const length = Number(element.length || 100);
  const tail = Number(element.tailLength || 0);
  const coords = [[-half, tail], [-half, -length], [half, -length], [half, tail]];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const points = coords.map(([x, y]) => [
    cx + (x * cos) - (y * sin),
    cy + (x * sin) + (y * cos)
  ]);
  ctx.fillStyle = elementColor(element);
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  points.slice(1).forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
  if (Number(element.capRadius || 0) > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, Number(element.capRadius), 0, Math.PI * 2);
    ctx.fill();
  }
}

function hourNumeralNumbers(element) {
  const mode = element.mode || "cardinal";
  if (mode === "none") {
    return [];
  }
  if (mode === "all") {
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  }
  if (mode === "custom") {
    return [...new Set(element.numbers || [])]
      .map((value) => Number(value))
      .filter((value) => Number.isInteger(value) && value >= 1 && value <= 12)
      .sort((a, b) => a - b);
  }
  return [3, 6, 9, 12];
}

function drawHourNumerals(element) {
  const numbers = hourNumeralNumbers(element);
  const point = elementPoint(element);
  const cx = point.x;
  const cy = point.y;
  const radius = Number(element.radius || 160);
  ctx.fillStyle = elementColor(element);
  ctx.font = fonts[element.font] || fonts.medium;
  ctx.textAlign = element.align || "center";
  ctx.textBaseline = {
    top: "top",
    middle: "middle",
    bottom: "bottom"
  }[element.valign || "middle"];

  for (const number of numbers) {
    const normalized = number % 12;
    const angle = degToRad(-90 + normalized * 30);
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    ctx.fillText(String(number), x, y);
  }
}

function drawText(element) {
  const text = element.type === "dataText" ? dataTextValue(element) : String(element.text || "");
  const point = elementPoint(element);
  ctx.fillStyle = elementColor(element);
  ctx.font = fonts[element.font] || fonts.tiny;
  ctx.textAlign = element.align || "center";
  ctx.textBaseline = {
    top: "top",
    middle: "middle",
    bottom: "bottom"
  }[element.valign || "middle"];
  ctx.fillText(text, point.x, point.y);
}

function drawIconDataText(element) {
  const text = dataTextValue(element);
  const point = elementPoint(element);
  const iconSize = Number(element.iconSize || 14);
  const gap = Number(element.gap || 5);
  const fixedIconAsset = iconAssetForElement(element);
  const dynamicIconAsset = element.iconVisible === false || fixedIconAsset ? null : dynamicIconAssetForSourceValue(element.source, design.sample?.[element.source]);
  const iconAsset = fixedIconAsset || dynamicIconAsset;
  const fallbackIcon = element.icon || element.source || "steps";
  const legacyIcon = element.iconVisible === false || iconAsset ? "" : dynamicIconForSourceValue(element.source, design.sample?.[element.source], fallbackIcon);
  const hasIcon = Boolean(iconAsset || legacyIcon);
  const hasText = text !== "";
  ctx.font = fonts[element.font] || fonts.tiny;
  const textWidth = ctx.measureText(text).width;
  const totalWidth = hasIcon ? (hasText ? iconSize + gap + textWidth : iconSize) : textWidth;
  let startX = point.x;
  if ((element.align || "center") === "center") {
    startX -= totalWidth / 2;
  } else if (element.align === "right") {
    startX -= totalWidth;
  }

  const y = point.y;
  const textX = hasIcon && hasText ? startX + iconSize + gap : startX;
  if (iconAsset) {
    const image = assetImages.get(iconAsset.filename);
    if (image) {
      ctx.drawImage(image, startX, y - iconSize / 2, iconSize, iconSize);
    }
  } else if (legacyIcon) {
    drawMetricIcon(legacyIcon, startX + iconSize / 2, y, iconSize, elementColor(element, "iconColor", element.iconColor || element.color || "#fff"));
  }

  ctx.fillStyle = elementColor(element);
  ctx.textAlign = "left";
  ctx.textBaseline = {
    top: "top",
    middle: "middle",
    bottom: "bottom"
  }[element.valign || "middle"];
  if (hasText) {
    ctx.fillText(text, textX, y);
  }
}

function drawMetricIcon(icon, cx, cy, size, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.5, Math.round(size / 8));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (icon === "heartRate" || icon === "heart") {
    const s = size / 16;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 6 * s);
    ctx.bezierCurveTo(cx - 8 * s, cy + 1 * s, cx - 7 * s, cy - 6 * s, cx - 2 * s, cy - 4 * s);
    ctx.bezierCurveTo(cx, cy - 7 * s, cx + 2 * s, cy - 7 * s, cx + 4 * s, cy - 4 * s);
    ctx.bezierCurveTo(cx + 9 * s, cy - 6 * s, cx + 8 * s, cy + 1 * s, cx, cy + 6 * s);
    ctx.fill();
  } else if (icon === "battery") {
    const w = size;
    const h = size * 0.5;
    ctx.strokeRect(cx - w / 2, cy - h / 2, w * 0.82, h);
    ctx.beginPath();
    ctx.moveTo(cx + w * 0.36, cy - h * 0.18);
    ctx.lineTo(cx + w * 0.36, cy + h * 0.18);
    ctx.stroke();
  } else if (icon === "calories") {
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.12, size * 0.27, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.48);
    ctx.quadraticCurveTo(cx - size * 0.32, cy - size * 0.1, cx, cy + size * 0.1);
    ctx.quadraticCurveTo(cx + size * 0.28, cy - size * 0.14, cx, cy - size * 0.48);
    ctx.stroke();
  } else if (icon === "distance") {
    ctx.beginPath();
    ctx.arc(cx - size * 0.25, cy + size * 0.25, size * 0.16, 0, Math.PI * 2);
    ctx.arc(cx + size * 0.25, cy + size * 0.25, size * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.25, cy + size * 0.22);
    ctx.lineTo(cx, cy - size * 0.35);
    ctx.lineTo(cx + size * 0.25, cy + size * 0.22);
    ctx.stroke();
  } else if (icon === "weatherClear") {
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.25, 0, Math.PI * 2);
    ctx.moveTo(cx, cy - size * 0.5);
    ctx.lineTo(cx, cy - size * 0.34);
    ctx.moveTo(cx, cy + size * 0.34);
    ctx.lineTo(cx, cy + size * 0.5);
    ctx.moveTo(cx - size * 0.5, cy);
    ctx.lineTo(cx - size * 0.34, cy);
    ctx.moveTo(cx + size * 0.34, cy);
    ctx.lineTo(cx + size * 0.5, cy);
    ctx.stroke();
  } else if (icon === "weatherPartlyCloudy") {
    ctx.beginPath();
    ctx.arc(cx - size * 0.22, cy - size * 0.18, size * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    drawWeatherCloud(ctx, cx, cy, size);
  } else if (icon === "weatherRain") {
    drawWeatherCloud(ctx, cx, cy, size);
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.18, cy + size * 0.3);
    ctx.lineTo(cx - size * 0.28, cy + size * 0.52);
    ctx.moveTo(cx + size * 0.14, cy + size * 0.3);
    ctx.lineTo(cx + size * 0.04, cy + size * 0.52);
    ctx.stroke();
  } else if (icon === "weatherSnow") {
    drawWeatherCloud(ctx, cx, cy, size);
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.2, cy + size * 0.32);
    ctx.lineTo(cx - size * 0.2, cy + size * 0.52);
    ctx.moveTo(cx - size * 0.28, cy + size * 0.42);
    ctx.lineTo(cx - size * 0.12, cy + size * 0.42);
    ctx.moveTo(cx + size * 0.2, cy + size * 0.32);
    ctx.lineTo(cx + size * 0.2, cy + size * 0.52);
    ctx.moveTo(cx + size * 0.12, cy + size * 0.42);
    ctx.lineTo(cx + size * 0.28, cy + size * 0.42);
    ctx.stroke();
  } else if (icon === "weatherStorm") {
    drawWeatherCloud(ctx, cx, cy, size);
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.25);
    ctx.lineTo(cx - size * 0.12, cy + size * 0.52);
    ctx.lineTo(cx + size * 0.12, cy + size * 0.52);
    ctx.lineTo(cx, cy + size * 0.76);
    ctx.stroke();
  } else if (icon === "weatherFog") {
    drawWeatherCloud(ctx, cx, cy, size);
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.48, cy + size * 0.34);
    ctx.lineTo(cx + size * 0.48, cy + size * 0.34);
    ctx.moveTo(cx - size * 0.32, cy + size * 0.52);
    ctx.lineTo(cx + size * 0.32, cy + size * 0.52);
    ctx.stroke();
  } else if (icon === "weatherWind") {
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.5, cy - size * 0.2);
    ctx.lineTo(cx + size * 0.35, cy - size * 0.2);
    ctx.moveTo(cx - size * 0.34, cy);
    ctx.lineTo(cx + size * 0.5, cy);
    ctx.moveTo(cx - size * 0.5, cy + size * 0.2);
    ctx.lineTo(cx + size * 0.26, cy + size * 0.2);
    ctx.stroke();
  } else if (icon === "weather" || icon === "weatherCloudy") {
    drawWeatherCloud(ctx, cx, cy, size);
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.28, cy + size * 0.38);
    ctx.lineTo(cx - size * 0.02, cy - size * 0.28);
    ctx.lineTo(cx + size * 0.28, cy + size * 0.38);
    ctx.moveTo(cx - size * 0.34, cy + size * 0.38);
    ctx.lineTo(cx + size * 0.34, cy + size * 0.38);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWeatherCloud(targetCtx, cx, cy, size) {
  targetCtx.beginPath();
  targetCtx.arc(cx - size * 0.12, cy + size * 0.08, size * 0.26, Math.PI, 0);
  targetCtx.arc(cx + size * 0.16, cy + size * 0.06, size * 0.22, Math.PI, 0);
  targetCtx.lineTo(cx + size * 0.42, cy + size * 0.2);
  targetCtx.lineTo(cx - size * 0.4, cy + size * 0.2);
  targetCtx.closePath();
  targetCtx.stroke();
}

function dataTextValue(element) {
  if (element.valueVisible === false) {
    return "";
  }
  const sample = design.sample || {};
  const value = enumDisplayValue(element.source, sample[element.source] ?? "--");
  return `${element.prefix || ""}${value}${element.suffix || ""}`;
}

function drawSelection(element) {
  if (!("x" in element) || !("y" in element)) {
    return;
  }
  const point = elementPoint(element);
  ctx.save();
  ctx.strokeStyle = "#00d1b2";
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(point.x, point.y, element.type === "hourNumerals" ? Number(element.radius || 160) : 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function renderParts() {
  partsEl.innerHTML = "";
  if (visibleParts().length === 0) {
    partsEl.innerHTML = `<div class="empty-state">${t("noActiveParts")}</div>`;
    return;
  }
  for (const element of visibleParts()) {
    const row = document.createElement("div");
    row.tabIndex = 0;
    row.role = "button";
    row.className = `part-row${element.id === selectedId && element.locked !== true ? " selected" : ""}${element.locked === true ? " locked" : ""}${!isPowerVisible(element) ? " power-hidden" : ""}`;
    const selectRow = () => {
      if (element.locked === true) {
        return;
      }
      selectedId = element.id;
      renderAll();
    };
    row.addEventListener("click", selectRow);
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectRow();
      }
    });

    const viewerVisible = !viewerHiddenIds.has(element.id);
    const viewerToggle = document.createElement("button");
    viewerToggle.type = "button";
    viewerToggle.className = `part-icon-toggle viewer-toggle${viewerVisible ? " active" : ""}`;
    viewerToggle.title = viewerVisible ? t("hideViewerPart") : t("showViewerPart");
    viewerToggle.setAttribute("aria-label", viewerVisible ? t("hideViewerPart") : t("showViewerPart"));
    viewerToggle.setAttribute("aria-pressed", String(viewerVisible));
    viewerToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      if (viewerVisible) {
        viewerHiddenIds.add(element.id);
      } else {
        viewerHiddenIds.delete(element.id);
      }
      renderAll();
    });
    viewerToggle.append(createIcon(viewerVisible ? "eye" : "eyeOff"));

    const locked = element.locked === true;
    const lockToggle = document.createElement("button");
    lockToggle.type = "button";
    lockToggle.className = `part-icon-toggle lock-toggle${locked ? " active" : ""}`;
    lockToggle.title = locked ? t("unlockPart") : t("lockPart");
    lockToggle.setAttribute("aria-label", locked ? t("unlockPart") : t("lockPart"));
    lockToggle.setAttribute("aria-pressed", String(locked));
    lockToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      element.locked = !locked;
      if (element.locked === true && selectedId === element.id) {
        selectedId = firstSelectablePart()?.id || null;
      } else if (element.locked !== true) {
        selectedId = element.id;
      }
      renderAll();
    });
    lockToggle.append(createIcon(locked ? "lock" : "unlock"));

    const name = document.createElement("div");
    name.innerHTML = `<div class="part-name">${labelFor(element)}</div><div class="part-kind">${element.type}</div>`;
    const source = document.createElement("span");
    source.className = "part-kind";
    source.textContent = partMetaText(element);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "icon-button danger";
    remove.textContent = "x";
    remove.title = t("deletePart");
    remove.setAttribute("aria-label", t("deletePart"));
    remove.disabled = element.type === "background";
    remove.addEventListener("click", (event) => {
      event.stopPropagation();
      deletePart(element.id);
    });

    row.append(viewerToggle, lockToggle, name, source, remove);
    partsEl.append(row);
  }
}

function renderPosition() {
  const element = getSelected();
  positionFieldsEl.innerHTML = "";
  if (!element || !("x" in element) || !("y" in element)) {
    positionFieldsEl.innerHTML = `<div class="empty-state">${t("noPosition")}</div>`;
    return;
  }
  positionFieldsEl.append(positionNumberField("x", element));
  positionFieldsEl.append(positionNumberField("y", element));
}

function renderPower() {
  const element = getSelected();
  powerFieldsEl.innerHTML = "";
  if (!element) {
    powerFieldsEl.innerHTML = `<div class="empty-state">${t("noPart")}</div>`;
    return;
  }

  if (element.type !== "background") {
    const activeWrapper = document.createElement("label");
    activeWrapper.className = "toggle-field";
    const activeInput = document.createElement("input");
    activeInput.type = "checkbox";
    activeInput.checked = isElementActiveVisible(element);
    const activeText = document.createElement("span");
    activeText.textContent = t("showOnActive");
    activeInput.addEventListener("change", () => {
      if (!activeInput.checked && !isElementAodVisible(element)) {
        setElementAodVisible(element, true);
      }
      setElementActiveVisible(element, activeInput.checked);
      renderAll();
    });
    activeWrapper.append(activeInput, activeText);
    powerFieldsEl.append(activeWrapper);

    const aodWrapper = document.createElement("label");
    aodWrapper.className = "toggle-field";
    const aodInput = document.createElement("input");
    aodInput.type = "checkbox";
    aodInput.checked = isElementAodVisible(element);
    const aodText = document.createElement("span");
    aodText.textContent = t("showOnAod");
    aodInput.addEventListener("change", () => {
      if (!aodInput.checked && !isElementActiveVisible(element)) {
        setElementActiveVisible(element, true);
      }
      setElementAodVisible(element, aodInput.checked);
      renderAll();
    });
    aodWrapper.append(aodInput, aodText);
    powerFieldsEl.append(aodWrapper);
  }

  if ("x" in element && "y" in element) {
    const shiftWrapper = document.createElement("label");
    shiftWrapper.className = "toggle-field";
    const shiftInput = document.createElement("input");
    shiftInput.type = "checkbox";
    shiftInput.checked = element.aodNoShift !== true;
    const shiftText = document.createElement("span");
    shiftText.textContent = t("burnInShift");
    shiftInput.addEventListener("change", () => {
      if (shiftInput.checked) {
        delete element.aodNoShift;
      } else {
        element.aodNoShift = true;
      }
      renderAll();
    });
    shiftWrapper.append(shiftInput, shiftText);
    powerFieldsEl.append(shiftWrapper);
  }
}

function renderRotation() {
  const element = getSelected();
  rotationFieldsEl.innerHTML = "";
  const target = rotationTarget(element);
  if (!target) {
    rotationFieldsEl.innerHTML = `<div class="empty-state">${t("noRotation")}</div>`;
    return;
  }

  const controls = document.createElement("div");
  controls.className = "rotation-controls";
  const rotateLeft = document.createElement("button");
  rotateLeft.type = "button";
  rotateLeft.textContent = "-15";
  rotateLeft.title = t("rotateLeft");
  rotateLeft.setAttribute("aria-label", t("rotateLeft"));
  const input = document.createElement("input");
  input.type = "number";
  input.step = String(ROTATION_STEP_DEG);
  input.value = rotationValue(element);
  input.setAttribute("aria-label", t("rotationDeg"));
  const rotateRight = document.createElement("button");
  rotateRight.type = "button";
  rotateRight.textContent = "+15";
  rotateRight.title = t("rotateRight");
  rotateRight.setAttribute("aria-label", t("rotateRight"));

  const updateRotation = (value, rerender = true) => {
    const next = setRotationValue(element, value);
    input.value = next;
    if (rerender) {
      renderAll();
    } else {
      renderCanvas();
    }
  };

  rotateLeft.addEventListener("click", () => updateRotation(rotationValue(element) - ROTATION_STEP_DEG));
  rotateRight.addEventListener("click", () => updateRotation(rotationValue(element) + ROTATION_STEP_DEG));
  input.addEventListener("input", () => {
    if (input.value !== "") {
      updateRotation(input.value, false);
    }
  });
  input.addEventListener("change", () => updateRotation(input.value || 0));

  controls.append(rotateLeft, input, rotateRight);
  rotationFieldsEl.append(controls);
}

function renderData() {
  const element = getSelected();
  dataFieldsEl.innerHTML = "";
  if (element?.type === "hourNumerals") {
    renderHourNumeralFields(element);
    return;
  }
  if (!element || !(element.type === "dataText" || element.type === "iconDataText" || element.type === "text")) {
    dataFieldsEl.innerHTML = `<div class="empty-state">${t("noData")}</div>`;
    return;
  }

  if (element.type === "dataText" || element.type === "iconDataText") {
    dataFieldsEl.append(sourceField(element));
    dataFieldsEl.append(textField("prefix", element));
    dataFieldsEl.append(textField("suffix", element));
  } else if (element.type === "text") {
    dataFieldsEl.append(textField("text", element));
  }

  if (element.type === "iconDataText") {
    renderIconFields(element);
  }
}

function renderIconFields(element) {
  const visibleWrapper = document.createElement("label");
  visibleWrapper.className = "toggle-field";
  const visibleInput = document.createElement("input");
  visibleInput.type = "checkbox";
  visibleInput.checked = element.iconVisible !== false;
  const visibleText = document.createElement("span");
  visibleText.textContent = t("iconVisible");
  visibleInput.addEventListener("change", () => {
    element.iconVisible = visibleInput.checked;
    if (element.iconVisible) {
      ensureIconAsset(element);
    }
    renderAll();
  });
  visibleWrapper.append(visibleInput, visibleText);
  dataFieldsEl.append(visibleWrapper);

  const valueWrapper = document.createElement("label");
  valueWrapper.className = "toggle-field";
  const valueInput = document.createElement("input");
  valueInput.type = "checkbox";
  valueInput.checked = element.valueVisible !== false;
  const valueText = document.createElement("span");
  valueText.textContent = t("valueVisible");
  valueInput.addEventListener("change", () => {
    if (valueInput.checked) {
      element.valueVisible = true;
    } else {
      element.valueVisible = false;
    }
    renderAll();
  });
  valueWrapper.append(valueInput, valueText);
  dataFieldsEl.append(valueWrapper);

  const choices = iconAssets();
  if (choices.length === 0) {
    dataFieldsEl.insertAdjacentHTML("beforeend", `<div class="empty-state">${t("noIconAssets")}</div>`);
    return;
  }

  const selected = iconAssetForElement(element);
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = t("iconImage");
  const select = document.createElement("select");
  select.disabled = element.iconVisible === false;
  const autoOption = document.createElement("option");
  autoOption.value = "";
  autoOption.textContent = t("iconAuto");
  select.append(autoOption);
  for (const asset of choices) {
    const option = document.createElement("option");
    option.value = asset.resourceId;
    option.textContent = `${asset.resourceId} (${asset.filename})`;
    select.append(option);
  }
  select.value = selected ? selected.resourceId : "";
  select.addEventListener("change", () => {
    if (select.value === "") {
      delete element.iconFilename;
      delete element.iconResourceId;
      element.icon = iconForSource(element.source || "");
      renderAll();
      return;
    }
    const next = choices.find((asset) => asset.resourceId === select.value);
    if (next) {
      setIconAsset(element, next);
      renderAll();
    }
  });
  wrapper.append(label, select);
  dataFieldsEl.append(wrapper);
}

function renderHourNumeralFields(element) {
  const modeWrapper = document.createElement("div");
  modeWrapper.className = "field";
  const modeLabel = document.createElement("label");
  modeLabel.textContent = t("hourNumeralMode");
  const modeSelect = document.createElement("select");
  const modes = [
    ["cardinal", t("modeCardinal")],
    ["all", t("modeAll")],
    ["none", t("modeNone")],
    ["custom", t("modeCustom")]
  ];
  for (const [value, label] of modes) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    modeSelect.append(option);
  }
  modeSelect.value = element.mode || "cardinal";
  modeSelect.addEventListener("change", () => {
    element.mode = modeSelect.value;
    if (element.mode === "custom" && (!Array.isArray(element.numbers) || element.numbers.length === 0)) {
      element.numbers = [3, 6, 9, 12];
    }
    renderAll();
  });
  modeWrapper.append(modeLabel, modeSelect);
  dataFieldsEl.append(modeWrapper);

  if ((element.mode || "cardinal") !== "custom") {
    return;
  }

  const customWrapper = document.createElement("div");
  customWrapper.className = "field stacked";
  const customLabel = document.createElement("label");
  customLabel.textContent = t("hourNumeralCustom");
  const options = document.createElement("div");
  options.className = "numeral-options";
  const selected = new Set(hourNumeralNumbers(element));
  for (let number = 1; number <= 12; number += 1) {
    const label = document.createElement("label");
    label.className = "numeral-option";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = selected.has(number);
    input.addEventListener("change", () => {
      const next = new Set(hourNumeralNumbers(element));
      if (input.checked) {
        next.add(number);
      } else {
        next.delete(number);
      }
      element.numbers = [...next].sort((a, b) => a - b);
      renderAll();
    });
    const text = document.createElement("span");
    text.textContent = String(number);
    label.append(input, text);
    options.append(label);
  }
  customWrapper.append(customLabel, options);
  dataFieldsEl.append(customWrapper);
}

function renderFonts() {
  const element = getSelected();
  fontFieldsEl.innerHTML = "";
  if (!element || !("font" in element)) {
    fontFieldsEl.innerHTML = `<div class="empty-state">${t("noFont")}</div>`;
    return;
  }

  fontFieldsEl.append(selectField("font", element, fontNames));
  if ("align" in element) {
    fontFieldsEl.append(selectField("align", element, ["left", "center", "right"]));
  }
  if ("valign" in element) {
    fontFieldsEl.append(selectField("valign", element, ["top", "middle", "bottom"]));
  }
}

function renderSizes() {
  const element = getSelected();
  sizeFieldsEl.innerHTML = "";
  if (!element) {
    sizeFieldsEl.innerHTML = `<div class="empty-state">${t("noPart")}</div>`;
    return;
  }

  const keys = SIZE_FIELDS_BY_TYPE[element.type] || [];
  const editableKeys = keys.filter((key) => key in element);
  if (editableKeys.length === 0) {
    sizeFieldsEl.innerHTML = `<div class="empty-state">${t("noSize")}</div>`;
    return;
  }

  for (const key of editableKeys) {
    sizeFieldsEl.append(numberField(key, element, stepForKey(key)));
  }
}

function renderColors() {
  const element = getSelected();
  colorFieldsEl.innerHTML = "";
  if (!element) {
    colorFieldsEl.innerHTML = `<div class="empty-state">${t("noPart")}</div>`;
    return;
  }
  const colorKeys = Object.keys(element).filter((key) => (key === "color" || key.endsWith("Color")) && !key.startsWith("aod"));
  if (colorKeys.length === 0) {
    colorFieldsEl.innerHTML = `<div class="empty-state">${t("noColor")}</div>`;
    return;
  }
  const normalHeading = document.createElement("div");
  normalHeading.className = "field-section-label";
  normalHeading.textContent = t("normalColors");
  colorFieldsEl.append(normalHeading);
  for (const key of colorKeys) {
    colorFieldsEl.append(colorField(key, element));
  }
  const aodHeading = document.createElement("div");
  aodHeading.className = "field-section-label";
  aodHeading.textContent = t("aodColors");
  colorFieldsEl.append(aodHeading);
  for (const key of colorKeys) {
    const aodKey = aodColorFieldKey(key);
    colorFieldsEl.append(colorField(aodKey, element, {
      label: aodKey,
      fallback: defaultAodColor(element, key, element[key] || "#ffffff")
    }));
  }
}

function renderPalette() {
  if (!paletteEl) {
    return;
  }
  paletteEl.innerHTML = "";
  const query = (paletteFilterEl?.value || "").trim().toLowerCase();
  let rendered = 0;
  rendered += renderBasicPartPalette(query);
  const used = usedSourceSet();
  for (const group of DATA_SOURCE_GROUPS) {
    const section = document.createElement("section");
    section.className = "palette-group";
    const heading = document.createElement("h3");
    heading.textContent = group.label;
    section.append(heading);

    const grid = document.createElement("div");
    grid.className = "palette-grid";
    for (const source of group.sources) {
      if (!paletteItemMatches(query, source, "data")) {
        continue;
      }
      const item = document.createElement("button");
      const added = used.has(source);
      item.type = "button";
      item.className = `palette-item${added ? " added" : ""}`;
      item.disabled = added;
      item.addEventListener("click", () => addDataPart(source));

      const name = document.createElement("span");
      name.className = "palette-source";
      name.textContent = source;
      const sample = document.createElement("span");
      sample.className = "palette-sample";
      sample.textContent = enumDisplayValue(source, design.sample?.[source] ?? "--");
      const action = document.createElement("span");
      action.className = "palette-action";
      action.textContent = added ? t("paletteAdded") : (isAwakePreview() ? t("paletteAdd") : t("paletteAddAod"));
      item.append(name, sample, action);
      grid.append(item);
    }
    if (grid.children.length === 0) {
      continue;
    }
    section.append(grid);
    paletteEl.append(section);
    rendered += 1;
  }

  if (rendered === 0) {
    paletteEl.innerHTML = `<div class="empty-state">${t("paletteNoMatches")}</div>`;
  }
}

function renderEnumAssetPanel() {
  const section = document.createElement("section");
  section.className = "enum-assets";

  const heading = document.createElement("h3");
  heading.textContent = t("iconLibrary");
  section.append(heading);

  const upload = document.createElement("div");
  upload.className = "asset-upload";

  const fileField = document.createElement("label");
  fileField.className = "field stacked";
  const fileLabel = document.createElement("span");
  fileLabel.textContent = t("iconFile");
  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".svg,.png,.jpg,.jpeg,image/svg+xml,image/png,image/jpeg";
  fileField.append(fileLabel, fileInput);

  const resourceField = document.createElement("label");
  resourceField.className = "field stacked";
  const resourceLabel = document.createElement("span");
  resourceLabel.textContent = t("iconResourceId");
  const resourceInput = document.createElement("input");
  resourceInput.type = "text";
  resourceInput.placeholder = t("iconResourceIdPlaceholder");
  resourceField.append(resourceLabel, resourceInput);

  const uploadButton = document.createElement("button");
  uploadButton.type = "button";
  uploadButton.textContent = t("uploadIcon");

  fileInput.addEventListener("change", () => {
    if (!resourceInput.value.trim() && fileInput.files?.[0]) {
      resourceInput.value = resourceIdCandidateFromFilename(fileInput.files[0].name);
    }
  });
  uploadButton.addEventListener("click", async () => {
    uploadButton.disabled = true;
    try {
      await uploadLocalIcon(fileInput, resourceInput);
    } catch (error) {
      setStatus(error.message);
    } finally {
      uploadButton.disabled = false;
    }
  });

  upload.append(fileField, resourceField, uploadButton);
  section.append(upload);

  const note = document.createElement("div");
  note.className = "enum-assets-note";
  note.textContent = t("localIconLocation");
  section.append(note);

  const grid = document.createElement("div");
  grid.className = "asset-grid";
  for (const asset of iconAssets()) {
    const item = document.createElement("div");
    item.className = "asset-item";
    const preview = document.createElement("img");
    preview.src = asset.url;
    preview.alt = asset.resourceId;
    const name = document.createElement("span");
    name.textContent = asset.resourceId;
    const source = document.createElement("small");
    source.textContent = asset.source === "local" ? t("assetSourceLocal") : t("assetSourceTemplate");
    item.append(preview, name, source);
    grid.append(item);
  }
  section.append(grid);
  return section;
}

function renderEnumEditor() {
  if (!enumEditorEl) {
    return;
  }
  enumEditorEl.innerHTML = "";
  enumEditorEl.append(renderEnumAssetPanel());

  const location = document.createElement("div");
  location.className = "empty-state";
  location.textContent = `${t("enumMappingsPath")}: ${enumMappingsPath || "-"}`;
  enumEditorEl.append(location);

  for (const enumMap of enumMappings.enums || []) {
    const group = document.createElement("section");
    group.className = "enum-group";
    const heading = document.createElement("h3");
    heading.textContent = `${enumMap.id} (${(enumMap.sources || []).join(", ")})`;
    group.append(heading);

    for (const entry of enumMap.entries || []) {
      const row = document.createElement("div");
      row.className = "enum-row";

      const values = document.createElement("div");
      values.className = "enum-values";
      values.title = (entry.values || []).join(", ");
      values.textContent = (entry.values || []).slice(0, 2).join(", ");

      const labelInput = document.createElement("input");
      labelInput.type = "text";
      labelInput.value = entry.label || "";
      labelInput.addEventListener("input", () => {
        entry.label = labelInput.value;
      });

      const iconSelect = document.createElement("select");
      const hasIcons = enumMapHasIcons(enumMap);
      iconSelect.disabled = !hasIcons;
      const noneOption = document.createElement("option");
      noneOption.value = "";
      noneOption.textContent = "-";
      iconSelect.append(noneOption);
      for (const asset of iconAssets()) {
        if (!asset.resourceId) {
          continue;
        }
        const option = document.createElement("option");
        option.value = asset.resourceId;
        option.textContent = `${asset.resourceId} (${asset.filename})`;
        iconSelect.append(option);
      }
      iconSelect.value = entry.resourceId || ENUM_ICON_RESOURCES[entry.icon] || "";

      const preview = document.createElement("div");
      preview.className = "enum-icon-preview";
      const updatePreview = () => {
        preview.innerHTML = "";
        const resourceId = entry.resourceId || ENUM_ICON_RESOURCES[entry.icon];
        const asset = resourceId ? iconAssets().find((item) => item.resourceId === resourceId) : null;
        if (asset) {
          const img = document.createElement("img");
          img.src = asset.url;
          img.alt = resourceId;
          preview.append(img);
        }
      };
      iconSelect.addEventListener("change", () => {
        if (iconSelect.value) {
          entry.resourceId = iconSelect.value;
          delete entry.icon;
        } else {
          delete entry.icon;
          delete entry.resourceId;
        }
        updatePreview();
        renderCanvas();
        renderPalette();
      });
      updatePreview();

      row.append(values, labelInput, iconSelect, preview);
      group.append(row);
    }
    enumEditorEl.append(group);
  }
}

function renderBasicPartPalette(query) {
  const section = document.createElement("section");
  section.className = "palette-group";
  const heading = document.createElement("h3");
  heading.textContent = t("basicParts");
  section.append(heading);

  const grid = document.createElement("div");
  grid.className = "palette-grid";
  for (const template of BASIC_PART_TEMPLATES) {
    if (!paletteItemMatches(query, template.id, template.type)) {
      continue;
    }
    const added = isAwakePreview()
      ? design.elements.some((element) => element.id === template.id)
      : design.elements.some((element) => (element.id === template.id || element.baseId === template.id) && isElementAodVisible(element));
    const item = document.createElement("button");
    item.type = "button";
    item.className = `palette-item${added ? " added" : ""}`;
    item.disabled = added;
    item.addEventListener("click", () => restoreBasicPart(template.id));

    const name = document.createElement("span");
    name.className = "palette-source";
    name.textContent = template.id;
    const sample = document.createElement("span");
    sample.className = "palette-sample";
    sample.textContent = template.type;
    const action = document.createElement("span");
    action.className = "palette-action";
    action.textContent = added ? t("paletteAdded") : (isAwakePreview() ? t("restorePart") : t("paletteAddAod"));
    item.append(name, sample, action);
    grid.append(item);
  }

  if (grid.children.length === 0) {
    return 0;
  }
  section.append(grid);
  paletteEl.append(section);
  return 1;
}

function paletteItemMatches(query, name, detail) {
  if (!query) {
    return true;
  }
  return `${name} ${detail || ""}`.toLowerCase().includes(query);
}

function usedSourceSet() {
  const visibleInCurrentMode = isAwakePreview() ? isElementActiveVisible : isElementAodVisible;
  return new Set(design.elements
    .filter((element) => element.type === "dataText" || element.type === "iconDataText")
    .filter(visibleInCurrentMode)
    .map((element) => element.source)
    .filter(Boolean));
}

function assignAodDefaults(element) {
  if ("color" in element && element.type !== "background") {
    element.aodColor = aodConfig().color || element.color;
  }
  if ("majorColor" in element) {
    element.aodMajorColor = aodConfig().color || element.majorColor;
  }
  if ("minorColor" in element) {
    element.aodMinorColor = aodConfig().color || element.minorColor;
  }
  if ("iconColor" in element) {
    element.aodIconColor = aodConfig().color || element.iconColor;
  }
}

function restoreBasicPart(id) {
  if (isAwakePreview() && design.elements.some((element) => element.id === id)) {
    return;
  }
  if (!isAwakePreview() && design.elements.some((element) => (element.id === id || element.baseId === id) && isElementAodVisible(element))) {
    return;
  }
  const template = BASIC_PART_TEMPLATES.find((element) => element.id === id);
  if (!template) {
    return;
  }
  const restored = clonePart(template);
  if (!isAwakePreview()) {
    restored.id = uniquePartId(`aod-${template.id}`);
    restored.baseId = template.id;
    restored.zIndex = nextZIndex();
    restored.aodOnly = true;
    delete restored.activeOnly;
    delete restored.awakeOnly;
    delete restored.aodHidden;
    delete restored.sleepHidden;
    delete restored.sleepOnly;
    assignAodDefaults(restored);
  }
  design.elements.push(restored);
  viewerHiddenIds.delete(restored.id);
  selectedId = restored.id;
  renderAll();
  setStatus(`${t("partRestored")}: ${restored.id}`);
}

function clonePart(part) {
  return JSON.parse(JSON.stringify(part));
}

function addDataPart(source) {
  const element = createDataPart(source, { aodOnly: !isAwakePreview() });
  design.elements.push(element);
  viewerHiddenIds.delete(element.id);
  selectedId = element.id;
  renderAll();
  setStatus(`${t("partAdded")}: ${source}`);
}

function createDataPart(source, options = {}) {
  const type = shouldUseIconDataText(source) ? "iconDataText" : "dataText";
  const isAodOnly = options.aodOnly === true;
  const element = {
    id: uniquePartId(`${isAodOnly ? "aod-" : ""}data-${source}`),
    type,
    visible: true,
    zIndex: nextZIndex(),
    x: Math.round(design.device.width / 2),
    y: Math.round(design.device.height * 0.74),
    source,
    prefix: defaultPrefix(source),
    suffix: defaultSuffix(source),
    font: "xtiny",
    color: design.theme?.secondary || "#9aa8b8",
    align: "center",
    valign: "middle"
  };

  if (isAodOnly) {
    element.aodOnly = true;
    element.aodColor = aodConfig().color || element.color;
  }

  if (type === "iconDataText") {
    element.iconVisible = true;
    if (assignDefaultIconAsset(element, source)) {
      element.iconColor = element.color;
    } else {
      element.icon = iconForSource(source);
      element.iconColor = element.color;
    }
    if (isAodOnly) {
      element.aodIconColor = element.aodColor;
    }
    if (WEATHER_CONDITION_SOURCES.has(source)) {
      element.valueVisible = false;
    }
    element.iconSize = WEATHER_CONDITION_SOURCES.has(source) ? 24 : 14;
    element.gap = 5;
  }
  snapElement(element);
  return element;
}

function shouldUseIconDataText(source) {
  if (WEATHER_CONDITION_SOURCES.has(source)) {
    return true;
  }
  return [
    "steps",
    "stepGoal",
    "heartRate",
    "battery",
    "batteryInDays",
    "calories",
    "distance",
    "floors",
    "floorsClimbed",
    "activeMinutes",
    "stress",
    "respiration",
    "bodyBattery",
    "oxygenSaturation",
    "complicationBattery",
    "complicationSteps",
    "complicationCalories",
    "complicationFloorsClimbed",
    "complicationIntensityMinutes",
    "complicationHeartRate",
    "complicationWeeklyRunDistance",
    "complicationWeeklyBikeDistance",
    "complicationStress",
    "complicationBodyBattery",
    "complicationPulseOx",
    "complicationRespirationRate"
  ].includes(source) || source.startsWith("weather") || source.startsWith("complicationCurrentWeather") || source.startsWith("complicationForecastWeather");
}

function defaultPrefix(source) {
  const prefixes = {
    steps: "STP ",
    stepGoal: "GOAL ",
    heartRate: "HR ",
    battery: "BAT ",
    calories: "CAL ",
    floors: "FLR ",
    activeMinutes: "MIN ",
    stress: "STR ",
    respiration: "RESP ",
    bodyBattery: "BB ",
    oxygenSaturation: "SPO2 "
  };
  return prefixes[source] || "";
}

function defaultSuffix(source) {
  if (source === "battery" || source === "weatherHumidity" || source === "weatherPrecipitationChance" || source === "oxygenSaturation") {
    return "%";
  }
  if (source === "heartRate" || source === "respiration" || source === "complicationRespirationRate") {
    return "";
  }
  if (source.includes("Temperature") || source === "weatherFeelsLike" || source === "weatherHigh" || source === "weatherLow") {
    return "°";
  }
  return "";
}

function uniquePartId(base) {
  const normalized = base
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "part";
  let candidate = normalized;
  let index = 2;
  while (design.elements.some((element) => element.id === candidate)) {
    candidate = `${normalized}-${index}`;
    index += 1;
  }
  return candidate;
}

function nextZIndex() {
  return Math.max(0, ...design.elements.map((element) => Number(element.zIndex || 0))) + 1;
}

function numberField(key, target, step = "1") {
  const wrapper = document.createElement("div");
  wrapper.className = "field compact";
  const label = document.createElement("label");
  label.textContent = key;
  const input = document.createElement("input");
  input.type = "number";
  input.step = step;
  input.value = target[key];
  input.addEventListener("input", () => {
    target[key] = Number(input.value);
    renderCanvas();
  });
  wrapper.append(label, input);
  return wrapper;
}

function positionNumberField(key, target) {
  const wrapper = document.createElement("div");
  wrapper.className = "field compact";
  const label = document.createElement("label");
  label.textContent = key;
  const input = document.createElement("input");
  input.type = "number";
  input.step = "1";
  input.value = target[key];
  let before = null;
  input.addEventListener("focus", () => {
    before = capturePosition(target);
  });
  input.addEventListener("input", () => {
    target[key] = Number(input.value);
    renderCanvas();
  });
  input.addEventListener("change", () => {
    commitPositionUndo(target, before);
    before = capturePosition(target);
    renderAll();
  });
  wrapper.append(label, input);
  return wrapper;
}

function textField(key, target) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = key;
  const input = document.createElement("input");
  input.type = "text";
  input.value = target[key] ?? "";
  input.addEventListener("input", () => {
    target[key] = input.value;
    renderCanvas();
    renderParts();
  });
  wrapper.append(label, input);
  return wrapper;
}

function selectField(key, target, values) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = key;
  const select = document.createElement("select");
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  }
  select.value = target[key] || values[0];
  select.addEventListener("change", () => {
    target[key] = select.value;
    renderCanvas();
    renderParts();
  });
  wrapper.append(label, select);
  return wrapper;
}

function sourceField(target) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = "source";
  const select = document.createElement("select");
  for (const group of DATA_SOURCE_GROUPS) {
    const optgroup = document.createElement("optgroup");
    optgroup.label = group.label;
    for (const source of group.sources) {
      const option = document.createElement("option");
      option.value = source;
      option.textContent = source;
      optgroup.append(option);
    }
    select.append(optgroup);
  }
  select.value = target.source || "date";
  select.addEventListener("change", () => {
    target.source = select.value;
    if (target.type === "iconDataText" && target.iconVisible !== false) {
      if (WEATHER_CONDITION_SOURCES.has(select.value)) {
        if (target.valueVisible !== true) {
          target.valueVisible = false;
        }
        if (Number(target.iconSize || 0) < 20) {
          target.iconSize = 24;
        }
      } else if (target.valueVisible !== undefined) {
        delete target.valueVisible;
      }
      if (!assignDefaultIconAsset(target, select.value)) {
        delete target.iconFilename;
        delete target.iconResourceId;
        target.icon = iconForSource(select.value);
        target.iconColor = target.color;
      }
    }
    renderAll();
  });
  wrapper.append(label, select);
  return wrapper;
}

function iconForSource(source) {
  if (source === "heartRate" || source === "complicationHeartRate") {
    return "heartRate";
  }
  if (source === "battery" || source === "complicationBattery") {
    return "battery";
  }
  if (source === "calories" || source === "complicationCalories") {
    return "calories";
  }
  if (source === "distance" || source === "complicationWeeklyRunDistance" || source === "complicationWeeklyBikeDistance") {
    return "distance";
  }
  if (source.startsWith("weather") || source.startsWith("complicationCurrentWeather") || source.startsWith("complicationForecastWeather")) {
    return "weather";
  }
  if (source === "stress" || source === "complicationStress" || source === "bodyBattery" || source === "complicationBodyBattery") {
    return "heartRate";
  }
  return "steps";
}

function stepForKey(key) {
  return key.endsWith("Deg") || key === "fontScale" ? "0.1" : "1";
}

function colorField(key, target, options = {}) {
  const wrapper = document.createElement("div");
  wrapper.className = "field";
  const label = document.createElement("label");
  label.textContent = options.label || key;
  const input = document.createElement("input");
  input.type = "color";
  input.value = target[key] || options.fallback || "#ffffff";
  input.addEventListener("input", () => {
    target[key] = input.value;
    renderCanvas();
  });
  wrapper.append(label, input);
  return wrapper;
}

function aodColorFieldKey(key) {
  return key === "color" ? "aodColor" : `aod${key.slice(0, 1).toUpperCase()}${key.slice(1)}`;
}

function labelFor(element) {
  return element.label || element.id;
}

function partMetaText(element) {
  if (element.locked === true) {
    return t("lockedPart");
  }
  let screen = "";
  if (isElementActiveVisible(element) && isElementAodVisible(element)) {
    screen = t("bothScreens");
  } else if (isElementAodVisible(element)) {
    screen = t("aodOnly");
  } else if (isElementActiveVisible(element)) {
    screen = t("activeOnly");
  }
  let detail = element.source || "";
  if (element.type === "hourNumerals") {
    const mode = element.mode || "cardinal";
    detail = mode === "custom" ? `${mode}: ${hourNumeralNumbers(element).join(",")}` : mode;
  }
  return [screen, detail].filter(Boolean).join(" ");
}

function deletePart(id) {
  const index = design.elements.findIndex((element) => element.id === id);
  if (index < 0 || design.elements[index].type === "background") {
    return;
  }
  design.elements.splice(index, 1);
  viewerHiddenIds.delete(id);
  undoStack = undoStack.filter((entry) => entry.id !== id);
  if (selectedId === id) {
    selectedId = firstSelectablePart()?.id || null;
  }
  renderAll();
  setStatus(t("partDeleted"));
}

function getSelected() {
  const element = design.elements.find((item) => item.id === selectedId);
  return element?.locked === true ? null : element;
}

function getElementById(id) {
  return design.elements.find((element) => element.id === id);
}

function capturePosition(element) {
  if (!element || !("x" in element) || !("y" in element)) {
    return null;
  }
  return {
    id: element.id,
    x: Number(element.x),
    y: Number(element.y)
  };
}

function commitPositionUndo(element, before) {
  if (!before || !element || element.id !== before.id || !("x" in element) || !("y" in element)) {
    return;
  }

  if (Number(element.x) === before.x && Number(element.y) === before.y) {
    return;
  }

  undoStack.push(before);
  if (undoStack.length > UNDO_LIMIT) {
    undoStack.shift();
  }
  updateUndoButton();
}

function updateUndoButton() {
  undoMoveButton.disabled = undoStack.length === 0;
}

function undoMove() {
  const previous = undoStack.pop();
  if (!previous) {
    setStatus(t("undoEmpty"));
    updateUndoButton();
    return;
  }

  const element = getElementById(previous.id);
  if (!element) {
    updateUndoButton();
    return;
  }

  element.x = previous.x;
  element.y = previous.y;
  if (element.locked !== true) {
    selectedId = element.id;
  }
  renderAll();
  setStatus(t("undoDone"));
}

function snapCoord(value, axisSize) {
  const divisions = Number(gridDivisionsEl.value || 8);
  const step = axisSize / divisions;
  return Math.round(Math.round(value / step) * step);
}

function snapElement(element) {
  if (!snapToggleEl.checked || !element || !("x" in element) || !("y" in element)) {
    return;
  }
  element.x = snapCoord(Number(element.x), design.device.width);
  element.y = snapCoord(Number(element.y), design.device.height);
}

function snapSelectedWithUndo() {
  const element = getSelected();
  const before = capturePosition(element);
  snapElement(element);
  commitPositionUndo(element, before);
}

function moveSelected(dx, dy) {
  const element = getSelected();
  if (!element || !("x" in element) || !("y" in element)) {
    return;
  }
  const before = capturePosition(element);
  element.x = Number(element.x) + dx;
  element.y = Number(element.y) + dy;
  snapElement(element);
  commitPositionUndo(element, before);
  renderAll();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY
  };
}

function hitElement(point) {
  const elements = [...sortedElements()].reverse();
  return elements.find((element) => {
    if (!isViewerVisible(element) || !isPowerVisible(element) || element.locked === true || !("x" in element) || !("y" in element)) {
      return false;
    }
    const elementCenter = elementPoint(element);
    const dx = elementCenter.x - point.x;
    const dy = elementCenter.y - point.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (element.type === "ring") {
      const radius = Number(element.radius || 0);
      return Math.abs(distance - radius) <= Math.max(14, Number(element.strokeWidth || 1) + 8);
    }
    if (element.type === "hourNumerals") {
      const radius = Number(element.radius || 160);
      return Math.abs(distance - radius) <= 38 || distance <= 28;
    }
    return distance <= 34;
  });
}

canvas.addEventListener("pointerdown", (event) => {
  const point = canvasPoint(event);
  const element = hitElement(point);
  if (!element) {
    return;
  }
  selectedId = element.id;
  drag = {
    id: element.id,
    dx: Number(element.x) - point.x,
    dy: Number(element.y) - point.y,
    before: capturePosition(element)
  };
  canvas.setPointerCapture(event.pointerId);
  renderAll();
});

canvas.addEventListener("pointermove", (event) => {
  if (!drag) {
    return;
  }
  const element = getElementById(drag.id);
  if (!element || element.locked === true || !("x" in element) || !("y" in element)) {
    return;
  }
  const point = canvasPoint(event);
  element.x = Math.round(point.x + drag.dx);
  element.y = Math.round(point.y + drag.dy);
  snapElement(element);
  renderCanvas();
  renderPosition();
});

canvas.addEventListener("pointerup", () => {
  if (drag) {
    commitPositionUndo(getElementById(drag.id), drag.before);
  }
  drag = null;
});

canvas.addEventListener("pointercancel", () => {
  if (drag) {
    commitPositionUndo(getElementById(drag.id), drag.before);
  }
  drag = null;
});

document.querySelector("#moveUp").addEventListener("click", () => moveSelected(0, -Number(moveStepEl.value || 1)));
document.querySelector("#moveDown").addEventListener("click", () => moveSelected(0, Number(moveStepEl.value || 1)));
document.querySelector("#moveLeft").addEventListener("click", () => moveSelected(-Number(moveStepEl.value || 1), 0));
document.querySelector("#moveRight").addEventListener("click", () => moveSelected(Number(moveStepEl.value || 1), 0));
undoMoveButton.addEventListener("click", undoMove);

document.addEventListener("keydown", (event) => {
  const tag = event.target?.tagName;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && !["INPUT", "SELECT", "TEXTAREA"].includes(tag)) {
    event.preventDefault();
    undoMove();
  }
});

gridToggleEl.addEventListener("change", renderCanvas);
gridDivisionsEl.addEventListener("input", () => {
  gridValueEl.textContent = gridDivisionsEl.value;
  if (snapToggleEl.checked) {
    snapSelectedWithUndo();
  }
  renderAll();
});
snapToggleEl.addEventListener("change", () => {
  if (snapToggleEl.checked) {
    snapSelectedWithUndo();
  }
  renderAll();
});
aodPreviewToggleEl?.addEventListener("change", renderAll);

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-button").forEach((item) => item.classList.toggle("active", item === button));
    document.querySelectorAll(".tab-panel").forEach((panel) => panel.classList.toggle("active", panel.id === `tab-${button.dataset.tab}`));
  });
});

languageSelectEl.addEventListener("change", () => {
  currentLanguage = languageSelectEl.value;
  localStorage.setItem("codex-face-language", currentLanguage);
  applyLanguage();
});

paletteFilterEl.addEventListener("input", renderPalette);

saveEnumMappingsButton?.addEventListener("click", async () => {
  try {
    const result = await requestJson("/api/enum-mappings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enumMappings: serializedEnumMappings() })
    });
    await loadEnumMappings();
    renderAll();
    setStatus(`${t("enumMappingsSaved")}: ${result.path}`);
  } catch (error) {
    setStatus(error.message);
  }
});

codexProjectFolderEl.addEventListener("input", () => {
  localStorage.setItem(CODEX_PROJECT_FOLDER_KEY, codexProjectFolderEl.value.trim());
  updateCodexCommandPreview();
});

runCodexButton.addEventListener("click", async () => {
  const prompt = codexPromptEl.value.trim();
  if (!prompt) {
    setStatus(t("promptRequired"));
    codexOutputEl.textContent = t("promptRequired");
    return;
  }
  try {
    setCodexRunning(true);
    codexOutputEl.textContent = t("codexRunning");
    const response = await requestJson("/api/codex/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectFolder: codexProjectFolderEl.value.trim(),
        prompt,
        includeDesign: codexIncludeDesignEl.checked,
        design
      })
    });
    activeCodexJobId = response.job.id;
    renderCodexJob(response.job);
    setStatus(t("codexRunning"));
    startCodexPolling(activeCodexJobId);
  } catch (error) {
    setCodexRunning(false);
    codexOutputEl.textContent = error.message;
    setStatus(error.message);
  }
});

cancelCodexButton.addEventListener("click", async () => {
  if (!activeCodexJobId) {
    return;
  }
  try {
    const response = await requestJson(`/api/codex/jobs/${encodeURIComponent(activeCodexJobId)}/cancel`, {
      method: "POST"
    });
    renderCodexJob(response.job);
    window.clearInterval(codexPollTimer);
    codexPollTimer = null;
    activeCodexJobId = null;
    setStatus(t("codexCancelled"));
  } catch (error) {
    codexOutputEl.textContent = error.message;
    setStatus(error.message);
  }
});

installDialogCloseEl.addEventListener("click", closeInstallDialog);
installDialogCloseButtonEl.addEventListener("click", closeInstallDialog);

installDialogEl.addEventListener("cancel", (event) => {
  if (activeInstallJobId) {
    event.preventDefault();
  }
});

installButton.addEventListener("click", async () => {
  showInstallDialog();
  renderInstallJob({
    status: "running",
    phase: "saving",
    output: "",
    error: ""
  });
  setStatus(t("installSaving"));

  try {
    const response = await requestJson("/api/watch/install", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ design })
    });
    activeInstallJobId = response.job.id;
    renderInstallJob(response.job);
    startInstallPolling(activeInstallJobId);
  } catch (error) {
    const failedJob = {
      status: "failed",
      phase: "saving",
      output: "",
      error: error.message
    };
    activeInstallJobId = null;
    renderInstallJob(failedJob);
    setStatus(`${t("installFailed")}: ${error.message}`);
  }
});

saveButton.addEventListener("click", async () => {
  try {
    const result = await requestJson("/api/design", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(design)
    });
    setStatus(result.output || t("saved"));
  } catch (error) {
    setStatus(error.message);
  }
});

snapshotButton.addEventListener("click", async () => {
  try {
    const result = await requestJson("/api/snapshots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: snapshotNameEl.value,
        design
      })
    });
    await loadSnapshotList();
    snapshotSelectEl.value = result.name;
    setStatus(`${t("snapshotSaved")} ${result.name}`);
  } catch (error) {
    setStatus(error.message);
  }
});

loadSnapshotButton.addEventListener("click", async () => {
  try {
    if (!snapshotSelectEl.value) {
      return;
    }
    design = await requestJson(`/api/snapshots/${encodeURIComponent(snapshotSelectEl.value)}`);
    selectedId = firstSelectablePart()?.id || null;
    undoStack = [];
    renderAll();
    setStatus(`${t("snapshotLoaded")} ${snapshotSelectEl.value}`);
  } catch (error) {
    setStatus(error.message);
  }
});

exportButton.addEventListener("click", async () => {
  try {
    renderCanvas();
    const result = await requestJson("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: "latest.png",
        dataUrl: canvas.toDataURL("image/png")
      })
    });
    setStatus(`Exported ${result.path}`);
  } catch (error) {
    setStatus(error.message);
  }
});

load().catch((error) => setStatus(error.message));
