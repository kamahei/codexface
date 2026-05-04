---
name: garmin-face-collab
description: Codex-led Garmin Connect IQ watch face design workflow for this repository. Use when the user asks to create, restyle, arrange, preview, save, or build a Garmin smartwatch face in codexface, including changes to codex-face/design/face-design.json, generated Monkey C, imagegen assets, the local preview web UI, snapshots, and Connect IQ build/install checks.
---

# Garmin Face Collab

## Workflow

Use Codex as the primary designer and implementer. Treat the web UI as a preview and light-adjustment surface, not as the main design editor.

1. Read `codex-face/design/face-design.json` before changing the face.
2. Make structural/design changes in `face-design.json`; do not hand-edit `codex-face/source/FaceDesign.mc`.
3. Run `node tools/design/compile-design.js` after design JSON changes.
4. Run `.\codex-face\scripts\build.ps1 -Device fenix847mm` before reporting a buildable face.
5. Use `node tools/editor/server.js` when the user wants browser preview or light position/color/font/size adjustment.

## Naming

The project and app are `Codex Face`. It is currently developed for tactix 8 / fēnix 8 class devices but is not tactix-only.

## Design Source

`face-design.json` is the single source for layout and styling. Existing element types are:

- `background`
- `bitmap`
- `ring`
- `ticks`
- `hand`
- `text`
- `dataText`
- `iconDataText`
- `hourNumerals`

For new data displays, prefer `dataText` or `iconDataText` with a source listed in `docs/data-sources.md`.

Use simple, stable IDs such as `heart-rate-top`, `steps-lower-left`, or `sleek-hour-hand`.

## Web Preview Role

The web UI should support:

- current face preview
- selecting an existing part
- changing position with drag/buttons/x-y fields
- changing colors exposed on the selected part
- changing font/source/size fields exposed on the selected part
- adding supported data sources from the palette
- deleting active parts from the face
- restoring deleted basic visual parts from the palette
- filtering the palette by partial part/source name
- locking parts so they cannot be selected while adjusting deeper parts
- hiding parts in the browser viewer without mutating build visibility
- undoing position changes
- grid display and snap
- saving to the main design
- temporary save/load from `codex-face/design/snapshots`
- running local Codex CLI requests from the browser Codex tab
- English/Japanese UI labels

Do not turn the web UI into a full free-form editor unless the user explicitly changes direction.

Keep the default face focused on basic visual parts. All supported data sources belong in the palette, and non-basic data displays should be added only when requested. Treat 3/6/9/12 and all other clock numerals as one `hourNumerals` part instead of separate text elements.

The Parts tab `View` toggle is viewer-only. Do not persist it to `element.visible`; use delete/remove for persisted removal from the design. Deleted basic visual parts should be restorable from the Palette tab.

The browser Codex tab must remain local-only. It should run at most one `codex exec` job at a time with `--sandbox workspace-write` and without dangerous sandbox bypass flags. Store the project folder in browser local storage and keep job output out of tracked files.

## Imagegen Assets

When generating raster assets for the face:

1. Use the built-in imagegen flow unless the user explicitly requests another path.
2. Save final project-bound assets under `codex-face/resources/drawables/`.
3. Add a `<bitmap>` entry in `codex-face/resources/drawables/drawables.xml`.
4. Add or update a `bitmap` element in `face-design.json`.
5. Rebuild and verify.

Only commit generated assets after checking they are appropriate for OSS use and contain no personal data.

## Data Source Changes

When adding a data source, update:

- `codex-face/source/CodexFaceView.mc`
- `codex-face/design/face-design.json` sample data with dummy values only
- `tools/editor/static/app.js`
- `docs/data-sources.md`
- `docs/data-sources.ja.md`

Use official Garmin APIs and SDK samples as references. Garmin does not expose a general built-in health icon library to third-party watch faces, so use drawn icons or project-owned drawables.

## Validation

For code or design changes, run:

```powershell
node --check tools\design\compile-design.js
node --check tools\editor\server.js
node --check tools\editor\static\app.js
node tools\design\compile-design.js
.\codex-face\scripts\build.ps1 -Device fenix847mm
```

Report any check that cannot run.
