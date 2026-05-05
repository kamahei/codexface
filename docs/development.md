# Development Guide

This guide is for contributors and AI agents working on Codex Face. For Japanese, see [development.ja.md](development.ja.md).

## Development Environment

Required:

- Windows 10/11 with PowerShell
- Node.js 18 or later
- Garmin Connect IQ SDK installed via Garmin SDK Manager
- `monkeyc` on `PATH`, or usable wrappers in `tools/ciq-bin/`
- Java 17 or a Garmin SDK-compatible Java runtime
- OpenSSL for first-time developer key generation
- Codex CLI installed and authenticated for the browser `Codex` tab
- Garmin watch, Garmin USB storage mode, Windows portable-device access, or Connect IQ simulator

Recommended checks:

```powershell
node --version
monkeyc --version
java -version
openssl version
```

The current local scripts also look for bundled `tools/ciq-bin/monkeyc.cmd` if `monkeyc` is not on `PATH`.

## Project Structure

```text
codex-face/
  design/
    enum-mappings.json
    face-design.json
    snapshots/
  local/              # ignored user customizations
    design/
      enum-mappings.json
    resources/
      drawables/
    snapshots/
    source/
  resources/
    drawables/
    strings/
  scripts/
    build.ps1
    install-to-garmin.ps1
  source/
    CodexFaceApp.mc
    CodexFaceView.mc
    FaceDesign.mc
tools/
  design/
    compile-design.js
  editor/
    server.js
    static/
```

## Source Of Truth

For the tracked OSS template, edit:

```text
codex-face\design\face-design.json
```

Browser saves and personal Codex customizations use the ignored local design:

```text
codex-face\local\design\face-design.json
```

Enum labels and enum-to-icon mappings are centralized in:

```text
codex-face\design\enum-mappings.json
```

Browser enum edits are user customizations and are saved to:

```text
codex-face\local\design\enum-mappings.json
```

Do not manually edit generated drawing code:

```text
codex-face\source\FaceDesign.mc
codex-face\local\source\FaceDesign.mc
```

Regenerate the template with:

```powershell
node .\tools\design\compile-design.js
```

Regenerate the local design with:

```powershell
node .\tools\design\compile-design.js --design .\codex-face\local\design\face-design.json --out .\codex-face\local\source\FaceDesign.mc
```

To force a specific enum mapping file, add `--enum-mappings <path>`.

## Design JSON

Top-level keys:

- `device` - target device ID and screen geometry
- `theme` - reusable colors
- `sample` - dummy preview values for the browser UI
- `elements` - ordered watch face parts

Supported element types:

- `background`
- `bitmap`
- `ring`
- `ticks`
- `hand`
- `text`
- `dataText`
- `iconDataText`
- `hourNumerals`

`zIndex` draws from low to high. For a 454 x 454 round face, use `x: 227`, `y: 227` as the center.

## Data Sources

See [data-sources.md](data-sources.md). Data is collected in:

```text
codex-face\source\CodexFaceView.mc
```

When adding a source, update all relevant places:

- `CodexFaceView.mc`
- `codex-face/design/face-design.json` sample data
- `codex-face/design/enum-mappings.json` when the source returns enum values
- `tools/editor/static/app.js` source list and palette behavior
- `docs/data-sources.md`
- `docs/data-sources.ja.md`

Use official Connect IQ APIs first. Avoid raw sensor APIs in a watch face unless Garmin documentation confirms the app type and permissions are valid.

## Browser Editor

Start:

```powershell
node .\tools\editor\server.js
```

Main API endpoints:

- `GET /api/design`
- `POST /api/design`
- `GET /api/enum-mappings`
- `POST /api/enum-mappings`
- `GET /api/assets`
- `POST /api/assets`
- `GET /api/snapshots`
- `POST /api/snapshots`
- `GET /api/snapshots/:name`
- `POST /api/export`
- `POST /api/compile`
- `POST /api/watch/install`
- `GET /api/watch/install/jobs/:id`
- `GET /api/codex/info`
- `POST /api/codex/run`
- `GET /api/codex/jobs/:id`
- `POST /api/codex/jobs/:id/cancel`

The UI is bilingual. Add new labels to the `I18N` object or override table in `tools/editor/static/app.js`.

The Parts tab shows active parts only. Its `View` toggle is viewer-only and must not mutate `element.visible`; deleting a part is the operation that changes the saved design. The Palette tab lists restorable basic parts plus all supported data sources, supports partial-name filtering, and adds `dataText` or `iconDataText` elements on demand. Keep default `face-design.json` focused on basic visual parts unless a user explicitly asks to ship a data part by default.

The Enum tab edits enum labels and enum-to-icon mappings. Browser saves must write only `codex-face/local/design/enum-mappings.json`. The tab also lets users add PNG/JPG/SVG icons from the browser; the server saves them under `codex-face/local/resources/drawables/` and updates the local `drawables.xml` automatically.

The hour numerals are represented by one `hourNumerals` element. Do not add separate `3`, `6`, `9`, and `12` text elements for the standard numerals.

The top-bar watch install action saves the current browser design to `codex-face/local/design/face-design.json`, starts a one-at-a-time install job, runs `codex-face/scripts/build.ps1`, then runs `codex-face/scripts/install-to-garmin.ps1`. Keep progress and errors visible through the dialog and job polling API.

The Codex tab runs one local `codex exec` job at a time through `tools/editor/server.js`. It uses `--sandbox workspace-write` and `--ask-for-approval never`, runs with `codex-face/local/` as the only browser-writable workspace, stores that path in browser local storage, and writes per-job debug logs under ignored `codex-face/logs/codex-jobs/`.

Treat this browser runner as a lightweight convenience path, not the primary automation path for complex changes. Imagegen flows, broad edits, generated asset moves, and build-fix loops should be run from the console or the main Codex session where process state and follow-up work are easier to control.

## Image Assets

Place reusable public assets in:

```text
codex-face\resources\drawables\
```

If a bitmap is used by the watch face, add it to:

```text
codex-face\resources\drawables\drawables.xml
```

Generated or private experiments belong under ignored `codex-face\local\resources\drawables\`. Move only reviewed OSS-suitable assets into `codex-face\resources\drawables\`.

User icon customization should be possible through the browser Enum tab without asking users to edit JavaScript or XML. Local `drawables.xml` contains only local resource entries; normal builds merge it with the tracked template drawable definitions. Local files with the same filename as tracked drawables shadow the tracked file in browser preview and local builds.

## Build

Build the default target. If local design, local enum mappings, or local resources exist, this uses the local customization and overlays local source/resources for the build:

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm
```

Build the tracked template explicitly:

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm -Template
```

Output:

```text
codex-face\bin\CodexFace.prg
```

The first build generates local Garmin developer keys if they do not exist. These keys are private and ignored by Git.

## Install

Install to a USB-connected Garmin watch:

```powershell
.\codex-face\scripts\install-to-garmin.ps1 -PortableDeviceName "tactix 8 - 51mm"
```

For another watch, pass the Windows portable device name.

## Verification

Run these after code/design changes:

```powershell
node --check .\tools\design\compile-design.js
node --check .\tools\editor\server.js
node --check .\tools\editor\static\app.js
node .\tools\design\compile-design.js
.\codex-face\scripts\build.ps1 -Device fenix847mm
.\codex-face\scripts\build.ps1 -Device fenix847mm -Template
```

For UI work, also run the server and manually verify preview, language switching, part lock/unlock, position undo, grid/snap, save, snapshot/load, and PNG export.

## Privacy And OSS Policy

Keep the repository generic. Do not commit:

- Personal health data
- Real location or weather screenshots
- Personal snapshots
- `codex-face/local/` personal customizations
- Codex job logs
- PRG/build outputs
- Garmin developer keys
- `.env` or secrets
- Licensed/generated images unless they are approved for OSS use

Use dummy values in `face-design.json` samples. Runtime data should stay on the user's watch.
