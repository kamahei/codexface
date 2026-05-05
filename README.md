# Codex Face

Codex Face is an OSS-friendly Garmin Connect IQ watch face project for designing a watch face through conversation with Codex. The tracked `codex-face/design/face-design.json` is the template design. Browser saves and personal Codex customizations are written under ignored `codex-face/local/`.

Japanese documentation is available in [README.ja.md](README.ja.md).

## Current Target

- App folder: `codex-face`
- Primary development device: `fenix847mm` for tactix 8 / fēnix 8 47 mm class devices
- Watch face size: 454 x 454 px, round
- App name on device: `Codex Face`

The project is not tactix-only. Additional Garmin products can be added in `codex-face/manifest.xml` if the target device supports the required Connect IQ APIs.

## Requirements

- Windows PowerShell
- Node.js 18 or later
- Garmin Connect IQ SDK installed with Garmin SDK Manager
- `monkeyc` available on `PATH`, or the generated wrapper scripts in `tools/ciq-bin/`
- Java 17 or a Garmin SDK-compatible Java runtime
- OpenSSL for first-time local developer key generation
- Codex CLI installed and logged in when using the browser `Codex` tab
- A Garmin watch or Connect IQ simulator for final verification

Garmin documentation:

- Connect IQ SDK: https://developer.garmin.com/connect-iq/sdk/
- Connect IQ API docs: https://developer.garmin.com/connect-iq/api-docs/
- Complications API: https://developer.garmin.com/connect-iq/api-docs/Toybox/Complications.html
- Weather API: https://developer.garmin.com/connect-iq/api-docs/Toybox/Weather.html

## Quick Start

Start the local preview server from the repository root:

```powershell
node .\tools\editor\server.js
```

Open:

```text
http://127.0.0.1:5177/
```

Use another port when needed:

```powershell
node .\tools\editor\server.js 5178
```

## Browser UI

The UI supports English and Japanese. Use the language selector in the top bar.

Main features:

- Preview the current face
- Select active parts
- Delete active parts from the face
- Add supported device data from the part palette
- Restore deleted basic parts from the part palette
- Filter the part palette by partial name
- Lock parts so they cannot be selected from the preview while adjusting deeper parts
- Hide parts in the browser preview without changing the saved build output
- Move parts by drag, arrow buttons, or `x` / `y`
- Undo the latest position move
- Change colors
- Change text/data fonts and Garmin font sizes
- Change size fields such as ring radius, tick radius/length, hand length/width, bitmap size, and icon size
- Configure the hour numeral part as 3/6/9/12, all numbers, no numbers, or a custom set
- Edit enum labels and enum-to-icon mappings
- Add user-local PNG/JPG/SVG icons from the browser
- Show a 2 to 32 division grid
- Snap positions to the grid
- Build the current face and install it to a connected Garmin watch
- Save the main design
- Save and load temporary snapshots
- Export a PNG preview
- Run lightweight Codex CLI requests from the local web UI inside the ignored local workspace

## Build

Build a PRG for the default tactix 8 / fēnix 8 47 mm target:

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm
```

If local design, local enum mappings, or local resources exist, the build script uses the local customization and regenerates:

```text
codex-face\local\source\FaceDesign.mc
```

and writes:

```text
codex-face\bin\CodexFace.prg
```

To build the tracked template instead of the local custom design, pass `-Template`:

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm -Template
```

## Install On A Watch

Connect the Garmin watch by USB, then run:

```powershell
.\codex-face\scripts\install-to-garmin.ps1 -PortableDeviceName "tactix 8 - 51mm"
```

For another Garmin model, pass its Windows portable device name:

```powershell
.\codex-face\scripts\install-to-garmin.ps1 -PortableDeviceName "Your Garmin Device Name"
```

After copying, safely eject the watch and select `Codex Face` from the watch face list.

## Privacy And OSS Notes

Do not commit personal data. This repository should contain only source code, public documentation, dummy sample values, and reusable assets.

Runtime health/weather values are read on the user's device. They are not committed unless someone manually exports screenshots, snapshots, or logs containing private data.

The browser `Codex` tab is confined to `codex-face/local/` so it cannot update Git-tracked template files. Each Run Codex job writes a local debug log under `codex-face/logs/codex-jobs/`, and that directory is ignored by Git. Job output is not written to tracked files.

Browser saves for design, enum mappings, and user-added icons stay under `codex-face/local/`. User icons are saved to `codex-face/local/resources/drawables/` and are ignored by Git.

Ignored local/private files include:

- `codex-face/bin/`
- `codex-face/previews/*.png`
- `codex-face/design/snapshots/*.json`
- `codex-face/local/`
- `codex-face/logs/`
- Garmin developer keys
- `.prg`, `.iq`, debug XML, MIR, and generated build outputs
- `.env` and other secrets

## Documentation

- [docs/user-manual.md](docs/user-manual.md) - English user manual
- [docs/user-manual.ja.md](docs/user-manual.ja.md) - Japanese user manual
- [docs/development.md](docs/development.md) - English development guide
- [docs/development.ja.md](docs/development.ja.md) - Japanese development guide
- [docs/data-sources.md](docs/data-sources.md) - English data source reference
- [docs/data-sources.ja.md](docs/data-sources.ja.md) - Japanese data source reference
- [AGENTS.md](AGENTS.md) - AI agent implementation guide
