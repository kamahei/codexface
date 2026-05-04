# AGENTS.md

This file defines repo-specific rules for AI agents working on Codex Face.

## Project Intent

Codex Face is a generic OSS Garmin Connect IQ watch face project. It is currently developed against `fenix847mm` for tactix 8 / fēnix 8 class devices, but it is not tactix-only.

The user collaborates with Codex through conversation. The browser UI is a preview and light-adjustment surface, not a full visual editor.

## Source Of Truth

For the tracked OSS template, edit the design source:

```text
codex-face/design/face-design.json
```

For browser saves and user-specific customizations, use the ignored local design:

```text
codex-face/local/design/face-design.json
```

Do not hand-edit generated drawing code:

```text
codex-face/source/FaceDesign.mc
codex-face/local/source/FaceDesign.mc
```

Regenerate the template with:

```powershell
node .\tools\design\compile-design.js
```

Regenerate the local design with:

```powershell
node .\tools\design\compile-design.js --design .\codex-face\local\design\face-design.json --out .\codex-face\local\source\FaceDesign.mc
```

## Core Files

- `codex-face/source/CodexFaceView.mc` - runtime data collection and draw invocation
- `codex-face/source/CodexFaceApp.mc` - Connect IQ app entry
- `codex-face/design/face-design.json` - tracked template design source and dummy preview sample values
- `codex-face/local/design/face-design.json` - ignored user customization design, when present
- `tools/design/compile-design.js` - JSON to Monkey C generator
- `tools/editor/server.js` - local preview/save API
- `tools/editor/static/` - bilingual browser UI
- `docs/data-sources.md` and `docs/data-sources.ja.md` - supported data source list

## Implementation Rules

- Keep changes scoped to the requested watch face behavior.
- Preserve the generated-file boundary. Update the generator or JSON, then regenerate.
- Keep `codex-face` tracked files generic. User-created watch face customizations belong under ignored `codex-face/local/`.
- Keep UI text bilingual. Add English and Japanese strings to the `I18N` object or override table in `tools/editor/static/app.js`.
- Keep documentation bilingual. English is the default file, Japanese uses `.ja.md`.
- Use dummy sample values only. Do not commit personal health, location, weather, screenshots, snapshots, logs, or device identifiers.
- Do not rely on private Garmin native screens or undocumented APIs.
- Prefer official Connect IQ APIs and SDK samples as references.
- If adding a new data source, update `CodexFaceView.mc`, `face-design.json` sample data, the UI source list, and both data-source docs.
- Keep the default face focused on basic visual parts. All supported data sources should be available in the Palette tab, but non-basic data parts should not be present in the default `elements` list unless the user explicitly asks for them.
- Treat watch numerals as one `hourNumerals` element. Configure its mode or `numbers` array instead of creating separate `text` elements for 3, 6, 9, and 12.
- The Parts tab `View` toggle is viewer-only. Do not write preview hiding into `element.visible`; delete is the persisted removal operation.
- Basic visual parts deleted from the active design must be restorable from the Palette tab.
- Garmin does not provide a general built-in icon library for third-party watch faces. Use drawn `iconDataText` icons or project-owned assets in `resources/drawables`.
- User-specific imagegen assets must stay under `codex-face/local/resources/drawables/`. Move assets into tracked `codex-face/resources/drawables/` only after checking OSS suitability and confirming they should ship with the template.
- Preserve editor lock behavior: `element.locked` prevents part row selection and preview hit testing, but the lock checkbox must still be usable so the part can be unlocked.
- Preserve position undo behavior for drag, arrow movement, direct `x` / `y` edits, and snap changes.
- The browser Codex tab runs local `codex exec` through `tools/editor/server.js`. Keep it limited to `codex-face/local/`, one job at a time, `workspace-write`, and never add dangerous sandbox bypass flags.
- Do not persist Codex job output or project-folder selections into tracked files. Project folder selection belongs in browser local storage.

## Validation

Run these before reporting a buildable change:

```powershell
node --check .\tools\design\compile-design.js
node --check .\tools\editor\server.js
node --check .\tools\editor\static\app.js
node .\tools\design\compile-design.js
.\codex-face\scripts\build.ps1 -Device fenix847mm
.\codex-face\scripts\build.ps1 -Device fenix847mm -Template
```

For UI changes, also start:

```powershell
node .\tools\editor\server.js
```

and verify preview, language switching, part lock/unlock, viewer-only hide, basic-part restore, palette filtering, position undo, grid/snap, save, snapshot/load, PNG export, and the Codex tab's invalid-folder handling.

## Git Hygiene

Generated/private files are ignored:

- `codex-face/bin/`
- `codex-face/previews/*.png`
- `codex-face/design/snapshots/*.json`
- `codex-face/local/`
- `codex-face/logs/`
- Garmin developer keys
- `.prg`, `.iq`, debug XML, MIR, and other build outputs
- `.env` and secrets

Do not revert user changes unless explicitly instructed.
