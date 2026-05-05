# User Manual

This manual explains how to use Codex Face with the local browser preview. For Japanese, see [user-manual.ja.md](user-manual.ja.md).

## Concept

Codex is the main designer and implementer. You describe changes in chat, such as "make the hands more stylish" or "move steps to the lower left", and Codex edits the design/source files.

The browser UI is not a free-form drawing app. It is for previewing the current face, selecting existing parts, making small adjustments, saving, snapshotting, loading, and exporting preview images.

## Start The Server

From the repository root:

```powershell
cd D:\codexface
node .\tools\editor\server.js
```

Open:

```text
http://127.0.0.1:5177/
```

Use another port if needed:

```powershell
node .\tools\editor\server.js 5178
```

Stop the server with `Ctrl+C` in the PowerShell window.

## Language

The UI supports English and Japanese. Use the language selector in the top bar. This only changes the editor UI language; watch face text language is controlled by the data source you choose, such as `weekdayEn`, `weekdayJa`, `dateEn`, or `dateJa`.

## Screen Layout

- Left: current watch face preview
- Right: tabbed controls
- Top bar: save, snapshot, PNG export, language selector
- Preview controls: grid, grid divisions, snap

## Parts Tab

Select a part from the list. `View` hides or shows that part only in the browser preview. It does not change `codex-face/design/face-design.json`, and it does not remove the part from the built watch face.

Use the lock checkbox to lock a part. Locked parts remain visible, but they cannot be selected by clicking the preview or clicking the part row. This is useful when a large front part blocks access to parts behind it. Unlock the part from the same checkbox when you need to edit it again.

Use the delete button to remove a part from the active face. The background part cannot be deleted from the UI.

You can also select many unlocked parts directly on the preview.

## Palette Tab

The palette lists basic watch parts and supported device data sources grouped by category. Use the filter field to narrow the list by partial names such as `step`, `ring`, or `hand`.

Click `Restore` to put a deleted basic part back on the face. Click `Add` to place a data part on the face. Sources already used by an active data part are marked `Added`.

New data parts start near the lower center of the watch face. Select the new part, then use the Adjust tab to change position, color, font, prefix/suffix, icon, and size.

## Enum Tab

Use the Enum tab to edit how enum-backed data sources are displayed. This includes readable labels such as `Partly Cloudy` and icon mappings for weather condition values.

The template defaults live in:

```text
codex-face\design\enum-mappings.json
```

When you click `Save enum mappings` in the browser, the editor writes your customization to:

```text
codex-face\local\design\enum-mappings.json
```

The tracked template file is not modified by browser saves. If the local enum mapping file exists, normal builds use it. Template builds with `-Template` ignore it.

Icon choices in the Enum tab show actual drawable resources. Template icons come from `codex-face\resources\drawables\`; user icons are added from the browser and are saved under `codex-face\local\resources\drawables\`.

## Codex Tab

Use this tab to run Codex CLI directly from the local web UI. The browser runner is confined to `codex-face\local\` so it cannot update Git-tracked template files. Write the request, review the command preview, then click `Run Codex`.

The server runs:

```text
codex --ask-for-approval never exec -C "codex-face\local" --sandbox workspace-write -
```

The request is sent through standard input. `Include current face JSON` appends the browser's current design state to the request, including unsaved layout changes. Only one Codex job can run at a time. Use `Cancel` to stop the current job.

Codex customizations should write design JSON to `codex-face\local\design\face-design.json`, generated source to `codex-face\local\source\FaceDesign.mc`, and private assets to `codex-face\local\resources\drawables\`.

Use the Codex tab for lightweight local requests only. It runs through the local editor server (`browser -> tools/editor/server.js -> codex exec`), so long-running work such as image generation, broad multi-file changes, build-fix loops, or asset moves can stop midway or leave generated files outside the project. For substantial watch face changes, use Codex from the console or this chat, then use the browser UI for preview and light adjustment.

Each run writes a debug log under `codex-face\logs\codex-jobs\`. The Codex tab shows the log path near the top of the job output. This directory is ignored by Git.

The local workspace path is stored in browser local storage. Job output is shown in the page, and debug logs stay in the ignored local log directory unless you delete them.

## Adjust Tab

Available fields depend on the selected part.

- Position: drag, arrow buttons, `x`, and `y`
- Data: `source`, `prefix`, `suffix`, fixed text, and icon name where applicable
- Font: Garmin font name, horizontal alignment, vertical alignment
- Size: ring radius, tick radius/length/width, hand length/width/tail/cap, bitmap size, icon size/gap
- Color: any `color` or `*Color` field on the part

The hour numeral part is one part. In Data, choose 3/6/9/12, all numbers, no numbers, or a custom set of numbers. In Size, change its radius. In Font and Color, change the numeral style.

For a 454 x 454 round face, the center is:

```text
x: 227
y: 227
```

Use `Undo Move` to undo the latest position change from dragging, arrow buttons, direct `x` / `y` edits, or snap. `Ctrl+Z` / `Cmd+Z` also works when focus is not inside an input field.

## Grid And Snap

Enable `Grid` to show guide lines. Use `Divisions` to choose 2 through 32 divisions across the watch face. Enable `Snap` to move selected parts to the nearest grid intersection while dragging or changing grid divisions.

## Save

Click `Save` to write the browser design to:

```text
codex-face\local\design\face-design.json
```

Saving also regenerates:

```text
codex-face\local\source\FaceDesign.mc
```

The tracked `codex-face\design\face-design.json` and `codex-face\source\FaceDesign.mc` remain the OSS template.

Enum mapping saves are separate from face design saves. Use the Enum tab's `Save enum mappings` button when you change enum labels or icon mappings.

## Custom Icons

Use the Enum tab to add user-specific icons. Choose a PNG, JPG, or SVG file, optionally edit the generated `resource id`, then click `Add local icon`. The browser saves the file under:

```text
codex-face\local\resources\drawables\
```

The browser also updates this local resource definition automatically:

```text
codex-face\local\resources\drawables\drawables.xml
```

You normally do not need to edit JavaScript or XML for icon customization. After upload, the new icon appears in the Enum tab icon library and in enum icon dropdowns.

During a normal local build, the build script merges template drawable definitions with local drawable definitions. If a local file has the same filename as a template drawable file, the local file is used in the browser preview and local build. Template builds with `-Template` ignore local icons.

## Install To Watch

Click `Install to Watch` to save the current browser face, build the PRG, and transfer it to a connected Garmin watch.

The dialog shows the save, build, and transfer phases plus the command output. If no Garmin USB mass-storage drive or portable Garmin device is accessible, the transfer phase fails and the dialog shows the error.

## Snapshots

Click `Snapshot` to save the current browser design as a temporary JSON draft.

Snapshot folder:

```text
codex-face\local\snapshots\
```

Snapshots are ignored by Git because they can contain private experiments or screenshots-derived layout decisions. Loading a snapshot only changes the browser state. Click `Save` if you want it to become the main design.

## PNG Export

Click `PNG` to export the preview canvas to:

```text
codex-face\previews\latest.png
```

Preview images are ignored by Git. Review them before sharing because they can show personal health or weather data if exported from real values.

## Build After Design Work

After saving the design, build the PRG. If a local design or local enum mapping exists, the build uses the local customization by default:

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm
```

To build the tracked template instead, use:

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm -Template
```

Output:

```text
codex-face\bin\CodexFace.prg
```

## Install On Device

Connect the watch by USB and run:

```powershell
.\codex-face\scripts\install-to-garmin.ps1 -PortableDeviceName "tactix 8 - 51mm"
```

For another Garmin model, use its Windows portable device name:

```powershell
.\codex-face\scripts\install-to-garmin.ps1 -PortableDeviceName "Your Garmin Device Name"
```

Safely eject the watch, then select `Codex Face` from the watch face list.

## Common Issues

If the browser does not load, confirm that `node .\tools\editor\server.js` is still running and that you opened the correct port.

If real device data shows `--`, the device, simulator, permissions, sensor state, or cached weather state may not provide that value.

If the device does not update, click `Save`, rebuild the PRG, reinstall it, and then select the watch face again.
