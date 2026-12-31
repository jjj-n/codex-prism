<!-- Codex Prism · GPL-3.0-only · Modified 2026-12-31 by jjj-n. -->
<!-- Codex Prism · GPL-3.0-only · Modified 2026-12-28 · Local metrics preference and background usage. -->
<!-- Codex Prism · GPL-3.0-only · Local modification 2026-12-28 · Turn metrics and output split. -->
<div align="center">

# Codex Prism

**Optical UI, Prism Dock, Static/Video Wallpaper Studio & Pixel Companions for OpenAI Codex Desktop**

**English (Current)** | [简体中文](./README.zh-CN.md)

[![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-2563eb?style=flat-square)](./LICENSE)
[![Node.js >= 22](https://img.shields.io/badge/Node.js-%3E%3D%2022.0.0-16a34a?style=flat-square)](https://nodejs.org/)
[![Platform: Windows and Linux](https://img.shields.io/badge/Platform-Windows%20MSIX%20%7C%20Linux-1e293b?style=flat-square)](#)

</div>

> **Non-Affiliation, Attribution & License Notice**
>
> - **Codex Prism is an independent, unofficial open-source port** of [**Obsidian Prism**](https://github.com/RMvdesi/obsidian-prism) by [**RMvdesi**](https://github.com/RMvdesi) adapted for **OpenAI Codex Desktop** (Windows MSIX and Linux). It is **not affiliated with, endorsed by, or sponsored by OpenAI LLC or RMvdesi**.
> - Licensed under the **GNU General Public License v3.0 (`GPL-3.0-only`)**. Full upstream attributions and derivative modification notices are preserved in [`LICENSE`](./LICENSE), [`NOTICE`](./NOTICE), and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).

---

## Platform support

This repository ships packages for Codex Desktop on Windows and Linux. Claude Desktop is currently unsupported.

**macOS**　See the [community Mac port](https://github.com/YZLSHAKE/codex-prism-mac) maintained independently by YZLSHAKE for Apple Silicon on macOS 13 or later. Use its [releases](https://github.com/YZLSHAKE/codex-prism-mac/releases) and built-in updater. The two projects use separate UI update packages.

## Linux quick start

[Download the Linux archive](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.10/Codex-Prism-v0.4.10-Linux.tar.gz) · [SHA-256](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.10/SHA256SUMS.txt)

Use Node.js 22+ and a native desktop build with the Codex profile. Tested on Ubuntu x86-64 with ChatGPT 26.1212.42035. Prism looks for the desktop package under `/usr/lib/chatgpt` or `/usr/lib/codex`. For a different location, export `PRISM_CODEX_DIR` with the absolute path to the trusted directory containing the desktop executable and `resources/linux-package-metadata.json`. The standalone Codex CLI is insufficient.

Keep the source folder in a permanent location. From the folder containing `package.json`, run as your desktop user, without sudo or extra npm dependencies.

```sh
node bin/codex-prism.mjs install
# Save your work and fully quit the desktop app before the first launch.
node bin/codex-prism.mjs launch
node bin/codex-prism.mjs status
```

- Open **Codex (Prism)** from the applications menu and press **Alt + Shift + P**. Installation adds a launcher under `$XDG_DATA_HOME/applications` and a daemon under `$XDG_CONFIG_HOME/autostart` (defaults to `~/.local/share` and `~/.config`). Reinstall if you move the source or Node executable. Reinstalling keeps your login preference, including `Hidden=true` or `X-GNOME-Autostart-enabled=false` in the managed autostart file.
- A fresh launch enables local debugging on a random port on `127.0.0.1`. Other local processes could control the app through that port. Prism checks the profile lock, executable, user and listener via `/proc`. Run `node bin/codex-prism.mjs doctor` with a chat open for layout checks. The sign-in screen lacks chat controls.
- If status reports `bare-codex-running`, save your work, fully quit the desktop app and reopen **Codex (Prism)**. Prism leaves the current session open. If `notify-send` is unavailable or fails, Prism tries Zenity, KDialog and xmessage in order. If none are installed, run the launch command above to read the prompt in a terminal.
- Run `node bin/codex-prism.mjs uninstall` to stop Prism and remove its entries. Settings and wallpapers remain in `~/.codex-prism` unless you add `--purge`. Fully quit the desktop app and use its original launcher to close the debugging port. Start menu repair and update recovery are Windows-only.

## Get v0.4.10 for Windows

[Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.10/Codex-Prism-v0.4.10-Windows.zip) · [Standalone drive repair](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.10/Repair-Prism-Drive.cmd) · [Standalone icon repair](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.10/Repair-Prism-Icon.cmd) · [SHA-256 checksums](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.10/SHA256SUMS.txt) · [Release notes](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.10)

**What’s new**　The Settings pane shows your wallpaper again. Forked chats keep separate usage readings. The capsule hides during questions and returns with the latest values.

**Local build**　This version is based on v0.4.10. Merge future updates from source to keep the custom usage capsule, pet placement and animation changes. Activating an official UI package temporarily replaces the local interface.

**Upgrading between official versions?** On v0.2.0 through v0.4.9 use **Alt + Shift + P → System → Live UI updates → Check for updates** for UI fixes. The full package also adds a Settings background check to `doctor`.

**New installation or full upgrade**　Extract the ZIP into a permanent folder and run `npm.cmd run install:codex` next to `package.json`. Existing settings and wallpapers are preserved. See the [upgrade guide](./CHANGELOG.md) for Git checkouts.

**Blank Start menu icon?** Download and double-click [Repair-Prism-Icon.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.10/Repair-Prism-Icon.cmd) once, then reopen Start. Existing users can run the tool without reinstalling, updating the UI or using an administrator account.

### Usage heatmap and Windows recovery

**Home heatmap**. Open **Alt + Shift + P → Appearance → Usage heatmap** to start daily tracking. It is off by default. You can hide the card independently, pause tracking or clear its data. Hover a day or focus the grid and use the arrow keys. Choose 7 days, 30 days or all retained days.

Prism adds input and output, counting cached input once. It uses the latest request from the first report if available and then counts increases per session. Reports can be missed while Prism is closed or disconnected. A session counts once per local day while Prism is running. A restart can count it again. The chart is an activity estimate.

Only daily totals and session counts for up to 365 days are saved in the local Codex profile. Windows coordinate through transient fingerprints and counters. The heatmap never scans chats, stores session IDs or uploads data. Clear history before uninstalling to delete the calendar.

**Store installs on another drive**　Use a full upgrade or the offline [Repair-Prism-Drive.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.10/Repair-Prism-Drive.cmd) for v0.2.0 through v0.3.5. It locates the installed Prism helper, checks its original hash and keeps a `.prism-backup` copy. It preserves custom files and leaves the official app untouched. If automatic detection fails, place the tool next to the installed Prism `package.json` and run it again.

**Rollback**　Keep your previous installation folder. To return to that version, run its installation command again.

**Update recovery**　If Prism cannot connect after Codex restarts for an update, two checks for the same update trigger a prompt. No is the default. The prompt times out after 90 seconds. If you choose Yes, save your work and quit Codex from the tray within 10 minutes. Prism never forces Codex to close. Any exit during that window, including a crash, can trigger one restart. Recovery is skipped if Prism detects that Codex has already reopened.

### Start menu icon

A full v0.4.10 installation saves the installed app icon at `%USERPROFILE%\.codex-prism\CodexPrism.ico`. The shortcut keeps working when Store updates remove older packages. To refresh the copy, press **Alt + Shift + P → System → Start menu icon → Repair icon**.

The tool only targets the current user’s **Codex (Prism)** Start menu shortcut. It preserves the name and custom icons. The official app, desktop copies and taskbar pins stay untouched. Rolling back the UI leaves the repair in place.

## Use native colors without installing Prism

Download and extract the repository, then open [native-themes.html](./native-themes.html) in a browser. Choose a palette and accent, click **Copy theme** and import it into the matching light or dark slot in [Settings → Appearance](https://developers.openai.com/codex/app/settings). The offline picker needs no install, account, desktop connection or debugging port. If clipboard access is blocked, copy the selected text manually.

In the full version, **Look → Native theme export** controls the copy action. It exports a single theme on demand, including eligible local font names and a sampled accent if available. No wallpaper files, paths, messages, scripts or account data are included. Fonts must already be installed. Save your old theme code first and check the import preview, as the client may change its sharing format.

Full Prism runs scripts through a local debugging interface. It is unofficial and cannot guarantee compliance with all account terms or zero risk. To keep colors alone, export them, uninstall as described below, fully quit the app from the tray, reopen it from its official shortcut and import the theme. Hiding the panel or disabling effects does not close an existing debugging port. Native themes do not install wallpaper, pets or animations.

## Wallpaper Engine on Windows

Open **Alt + Shift + P → Wallpaper**, enable the gallery and choose a thumbnail. The feature starts off and stays hidden without compatible Steam wallpapers. Detection runs on first opening the wallpaper tab or restoring an enabled selection. Restart Prism after installing or adding wallpapers.

Run 64-bit Wallpaper Engine for scenes. Choose a short cached loop or live rendering. The main window owns playback. Switching wallpapers mutes audio. Your selection, mode and switches are stored locally without media paths. Windows PowerShell and .NET handle scene capture. No Python or FFmpeg installation is required.

Compatible H.264 MP4 files and local WebM video presets play on demand. Large supported VP9/Opus videos reuse a small read buffer and discard earlier frames. Incompatible players fall back to native looping or whole-file loading. Web projects without supported video show only a preview. Prism does not execute web wallpaper scripts.

## Prism Spectrum, the video wallpaper from the demo

[![Blue and violet light trails in Prism Spectrum](./assets/spectrum/preview.jpg)](https://raw.githubusercontent.com/XiGuaOhh/codex-prism/main/assets/spectrum/Prism-Spectrum.mp4)

Press **Alt + Shift + P**, open **Gallery → Scenes**, and select **Prism Spectrum** at the top. It plays silently offline and leaves all 16 local import slots available. Prism buffers the start of the next loop in advance for continuous motion.

[Download the seamless loop (MP4, 1920 × 1080, 60 fps, 12 seconds, about 18 MB)](https://raw.githubusercontent.com/XiGuaOhh/codex-prism/main/assets/spectrum/Prism-Spectrum.mp4). On older versions, use the import button in **Gallery** to open the file.

To match the demo, choose **Obsidian**, enable **Wallpaper colors**, and set Refraction to 94% and Intensity to 81%. In **Gallery**, set Tint to 9%, Blur to 0 px, Panels to 39%, Bubbles to 54%, and Chat mask to 3%.

## Appearance and controls

Use **Alt + Shift + P** or the title bar prism. Drag the left edge to resize the drawer from 380 to 560 px, or double-click to restore 424 px. Pinning reserves room for the conversation when the window is wide enough. Press **1–5** while the drawer has focus or **Esc** to close it. Right-click a tab to hide it. Use Undo or System to restore it.

| Tab | Features |
| --- | --- |
| Look | Obsidian, Charcoal, Crystal, and Alabaster previews. Follow Codex remembers a palette for each appearance. Picking the other brightness switches to manual mode. Native colors, accents, bubble materials, corners, edge light and glyph ripples are adjustable. Dot background and Immersive title bar have separate switches. Dot shares the current wallpaper. Choose Clear, Frosted or Focus for the title bar. Focus brightens the menu on hover or keyboard focus. |
| Gallery | The bundled Prism Spectrum video, six locally drawn landscapes, favorites, recent selections and up to 16 local imports. Images support PNG, JPEG, WebP, GIF and AVIF up to 25 MB. MP4 and WebM videos up to 50 MB pause on blur by default. |
| Motion | Off, Minimal, Smooth and Ultra, plus local UI and code fonts and ligatures. Smooth caret is scoped to focused rich text composers. Smooth and Ultra follow IME composition and snap across lines. The OS manages candidate windows and selection. Textareas and reduced motion keep the native caret. |
| Pets | The cat and Clawd pair is the default. Turn on Custom team and click portraits to choose 1–4 companions. Drag names or press the arrow keys to reorder. Click a name to lead task reactions. Turn the switch off to restore Solo, Pair or All. Winter wardrobe lets you dress each pet individually. Typing snow has its own switch. Try dragging, holding, stacking, miniature crabs, 11 time-based ornaments and the discovery log. |
| System | Enable Prism, choose language, restore hidden tabs, support the project or reset appearance without losing the gallery and favorites. |

Under **System → Support Codex Prism**, [GitHub Star](https://github.com/XiGuaOhh/codex-prism) opens the repository so you can star it yourself. Choose **Sponsor** to show the bundled WeChat or Alipay code and scan it with your phone. The codes stay hidden by default. Prism does not handle payments or record donations.

Imported copies and thumbnails stay under `%USERPROFILE%\.codex-prism\wallpapers`. Removing an import deletes its managed copy and retains source files and migrated backups. Discovery progress uses Prism-specific local storage keys. Wallpaper starts off. Use the compatibility probe below to check anchors after a host update.

## Runtime

- **Zero-Modification Architecture (Survives Codex Updates)**:
  - Never touches `WindowsApps` binaries, `app.asar`, auth credentials, or Codex internal SQLite databases.
  - Dynamically resolves the latest `OpenAI.Codex` MSIX `PackageFamilyName` and `DevToolsActivePort` at runtime via Windows `IActivationManager` (`--remote-debugging-port=0 --remote-debugging-address=127.0.0.1`).
  - Registers a lightweight user-level Scheduled Task (`CodexPrismDaemon`) + Start Menu shortcut `Codex (Prism)` + silent VBScript launchers, while keeping an untouched fallback `LaunchOfficialCodex.cmd`.
  - Automatically skips Codex's built-in `/avatar-overlay`, `pet`, and `extension` windows.

---

## Wallpaper colors, glass and task reactions

- Enable **Look → Wallpaper colors** and choose a wallpaper in **Gallery**. The caret, composer rim, message bubbles and dock use its colors. Manual accents take priority. Turning sampling back on selects Theme. The theme supplies the accent when the wallpaper is off.
- **Look → Liquid glass** adjusts optical refraction along the composer edge. Pointer highlights respect reduced motion. Reduced transparency disables the glass layer.
- **Pets → Task reactions** previews typing, cheering and a worried pose without sending a message. Smooth and Ultra react to the current turn. Only confirmed final responses trigger a celebration. Stopping gets a nod, recognized errors get a worried pose and unknown outcomes return to idle.
- The smooth caret follows the editor font size. A 14px font uses a roughly 14px by 1.5px caret even beside attachments or tall placeholders.

Color sampling uses a local 40 × 28 thumbnail or one decoded video frame. The resulting palette stays in renderer memory. Task reactions read control and status attributes without parsing message bodies.

## Composer and model picker

- While you type, the editor keeps the current line visible. Scrolling back to review the draft leaves the viewport where you put it.
- Send, model selection and reasoning effort share the current accent. Hover the context ring to see a usage bar. It turns amber at 80% and red at 92%. Panel and option animations respect reduced motion.
- Up to six images fit side by side at standard widths. Smaller windows keep horizontal scrolling and bring new previews into view. The remove button sits inside the top right corner of each preview.

### Conversation usage

Open **Alt + Shift + P → Appearance → Conversation usage**. Move the pointer over the capsule for 260 ms or focus it with Tab to see token counts, reasoning share, cache and context. Moving the capsule under a stationary pointer leaves the card closed. Move into the card to inspect it or press Esc to dismiss. It follows the active palette, accent, bubble material, corner and motion preferences.

The capsule stays hidden until the first measurement arrives. Only fields with readings appear. The capsule sits beside the permissions button and moves to its own row when space is tight or the editor would overlap. It returns when there is room.

Speed, TTFT and cache values keep their appearance across turns and retries. Each field keeps its last verified reading in the same conversation until a new value replaces it, even across several turns without reports. The details card identifies prior readings. They do not count toward the new turn’s usage or speed. With local metrics enabled, Prism can recover the immediately preceding completed turn even if it missed the start event.

- **Compact** keeps the ring, speed and latency together. Its two-section card shows reply and turn speed, TTFT, reply duration, net input (input minus cached tokens), the latest request’s cache rate, context and the weighted session cache rate. **Standard** supports inline cache and context percentages. **Full** adds window capacity and output from the latest request. Narrow windows wrap below the controls.
- **Output split** compares reasoning tokens with the remaining output (text and tools) for the turn, falling back to a labeled last request. Missing splits are omitted. Session turn and report counts require the start of the history. Usage reports can differ from tool and model calls.
- **Context** uses the latest verified request total and model window. Counts estimated from the native percentage alone carry an ≈ mark. Remaining space can differ from the auto-compaction threshold. Hiding the native ring only affects the Codex control.
- **Cache hit rate** divides cached input by all input, either for the session (default) or for the latest request.
- **Speed** initially includes tool time and waits between usage reports. The capsule always labels latency as TTFT. The card marks estimates based on the first reply time until an official measurement arrives. Where available, final message token counts and timestamps give average reply speed, excluding samples under 500 ms or above 600 tok/s. This does not measure instantaneous server throughput.

**New installations of this custom build enable local metrics by default.** Existing profiles keep their preference. Turning local metrics off persists across restarts, other settings changes and appearance resets. Older profiles with no preference and unreadable profiles keep local reads off.

Prism matches reports by host, thread and turn. It updates cumulative counters in place, keeping up to 20 turns per conversation for 256 conversations in memory. Only the durable host treats a sidebar `local:<uuid>` as the corresponding bare UUID. Local chats and forks remain separate.

Local metrics also controls saving and restoring completed local and Persistent turns. Once a turn completes and usage arrives, the Codex profile's IndexedDB (`codex-prism-usage-v1`) keeps numeric readings under hashed host/thread/turn keys, with the same limits as memory. Late reports update the same record. No raw identifiers, titles, messages or tool output are saved. Turning off local metrics suspends access to the database and leaves saved records in place. Window events still work when storage is off or unavailable.

For Persistent chats with missing reports, the verified composer's native context gauge can supply session and latest request counts, cache rates and context. Its snapshot has no turn ID, so it cannot establish a generation speed or turn delta. First reply timing supplies an estimated TTFT when available.

When enabled, the existing daemon uses Node's built-in SQLite to locate the active local rollout via a read-only lookup in `state_5.sqlite`. It starts with the last 4 MiB of JSONL and reads back up to 16 MiB in total if the turn start or preceding cumulative snapshot is missing. Subsequent reads process appended records. Records may contain chat text. Only numeric metrics and lookup state remain in memory. No chat text is logged, uploaded or sent to the renderer. Turning this off stops reads and releases the cache.

Local metrics can replace the estimate with official TTFT after completion and recover final reply tokens, turn average speed, tool counts and turn totals. Unavailable or incompatible records and remote conversations fall back to window events. Unknown values are omitted or marked with a dash.

## Task feedback and rendering

Open **Alt + Shift + P → Motion**. Each of the seven switches below starts on and saves independently. The Coding, Tests and Approval buttons preview the effects locally without running a command, sending a message or approving a request.

| Task feedback | Behavior |
| --- | --- |
| Task glow | A single sweep traces the composer on start. A confirmed final response brings a return sweep. Stopping or encountering an error skips it. |
| Task progress at the top | Shows the current step and elapsed time across chats and windows, then dismisses automatically. File counts and test results appear only when the current UI explicitly reports them. |
| Pet workbench | The active companion gets a pixel terminal, safety goggles for tests and a sign for pending approval. Enable a pet first. Task reactions remain a separate choice. |

Prism uses current-turn status markers, short activity labels and accessibility labels. Missing details fall back to a general working state. Choose Smooth or Ultra for animation. Reduced motion keeps status feedback static.

Each turn has its own timer. Prism uses the start time from Codex when available and corrects the initial estimate if that time arrives later. Main and detached windows exchange only hashed identifiers, start times and a flag indicating the time source in memory on this device. Closing all windows clears the timers. Timing stays local to the current view if the turn identifier is missing or a short identifier has no known owner.

| Rendering | Behavior |
| --- | --- |
| Adaptive frame rate | Reduce decorative work under sustained load. Hold routine pet animation during scrolls and fast sidebar sweeps. Dragging and landing still run. |
| High refresh rate | Estimate refresh from animation callbacks. Pointer lighting gets priority over larger background surfaces. |
| Long conversations | From 24 turns onward, limit bubble lighting to nearby turns and the latest one. Skip distant blur and shadows while preserving content, search, selection and scroll layout. |
| Free effects when hidden | Hidden or minimized windows release optical and pet canvases and lens maps, and pause video. Pet stacks and habitat decorations stay in place when you return. Visible but unfocused windows follow the two preferences below. |

## New chat background characters

Select **Look → Character ripples → New chat** or **All**. In Smooth or Ultra mode with positive intensity and Lightweight Prism off, characters keep moving slowly during typing, text composition, idle time and sidebar sweeps. Move the pointer back over the chat for interactive ripples. Scrolling pauses drawing until the view settles. System reduced motion settings still apply.

## Smart power saving

Hover over any switch to see its description. **Motion → Smart power saving** has five independent switches. All start on and retain your existing appearance choices. Video resumes once all applicable pause conditions have cleared.

| Switch | Behavior |
| --- | --- |
| Pause idle effects | After about 5 seconds, rest idle pets and the glow. New chat ripples keep moving slowly. Moving over the sidebar leaves resting pets asleep. |
| Lower video FPS when idle | Spectrum uses one 1080p player and switches between 30 fps for reading and 60 fps for interaction at one-second fragment boundaries. Playback speed stays constant. |
| Pause video while scrolling | Hold the current video frame until scrolling settles in the thread or sidebar. With adaptive frame rate enabled, fast sidebar sweeps also hold the frame. Scrolling inside the editor alone does not trigger this. |
| Pause effects on blur | Pause video and decorations while the window is unfocused. The task status, timer and activity indicator keep updating while visible. To keep playing on blur, also turn off **Gallery → Pause video on blur**. |
| Pause video while typing | Hold video and defer new glass maps during input and IME composition. Resume about 300 ms after input stops. |

The alternate Spectrum rendition adds about 8.2 MB. Both encodings transfer to the renderer only for this wallpaper and use a single decode timeline. Unsupported players fall back to the standard loop. Fast local imports use an optional presentation cap near 30 fps with the original decoder and unchanged file. Oversized frames, costly copies and slow presentation fall back to native playback. Savings depend on hardware, window size and content.

## Other performance options

**Motion → Performance** has two additional independent switches. Both start off and preserve existing appearance preferences.

- **Lightweight Prism** keeps the theme, wallpaper, caret and pets. It uses a static glow and skips live glass refraction, moving rims and ripples.
- **Reduce Codex motion** simplifies sidebar, thread, composer and menu transitions while keeping progress indicators and keyboard controls. The changes apply to the interface in Prism-managed windows. They leave Codex preferences, model selection and inference speed unchanged.

The standard mode avoids restarting the horizon or rescanning the shell when typing or swapping the send button. While the transcript scrolls, Prism holds the glow and particles in place and pauses glass refraction. Tint, opacity and base blur stay the same. Refraction resumes when scrolling stops. The model list opens at its final height and fades in together. Context usage wraps to fit narrow windows and larger fonts.

## Quick Start (Windows, Node.js >= 22)

Installation and normal use require no third-party `npm` dependencies. If you have the source archive, extract it, open PowerShell in the `codex-prism` folder containing `package.json`, and start at step 1.

```powershell
# Only run the next two lines when installing from the remote repository
git clone https://github.com/XiGuaOhh/codex-prism.git
cd codex-prism

# 1. Install shortcuts, register silent logon daemon, and attach to Codex
npm run install:codex

# 2. Inspect installation & runtime status
npm run status
npm run doctor

# 3. Read-only DOM contract probe against live Codex window
npm run probe
```

### Shortcuts & Usage
- Press **`Alt + Shift + P`** (or click the Prism icon in the title bar) to toggle **Prism Dock**.
- Launch Codex from Start Menu **`Codex (Prism)`** (or run `npm run launch`) so the local loopback debugging port is enabled on startup.
- A Store update can reopen Codex without the local debugging port. If Prism disappears, open **`Codex (Prism)`**. When the shortcut finds Codex running without a verified port (`focused_bare`), it offers **Retry** or **Cancel**. This can also happen during startup or after using the official shortcut.
- If Codex is starting, wait first. If needed, finish your work, quit Codex from the system tray, then select **Retry**. This runs the normal launcher once. A still-running instance is only focused. **Cancel** (the default) or a two-minute timeout does nothing further. Prism never schedules a restart on exit.
- The prompt requires a shortcut installed with this version. For older shortcuts, a failed retry, or `npm run launch` (no dialog), fully quit from the tray and reopen via **`Codex (Prism)`** or rerun the command. Check `npm run doctor` if Prism still does not attach.

### Live UI updates

The v0.4.10 signed UI update works on Windows and Linux and keeps the installed background service.

1. Open **Alt + Shift + P → System → Live UI updates**. Choose **Check for updates** to request the latest [stable GitHub release](https://github.com/XiGuaOhh/codex-prism/releases). There are no automatic checks.
2. Review the version and size, then confirm. The daemon downloads the UI package and validates the publisher signature, version and file list. It switches connected main and detached chat windows without closing Codex. Wallpapers can briefly reload. Finish any wallpaper import first.
3. Prism saves the change only after all participating windows pass health checks. Use **Restore** for one offline rollback. If switching fails, Prism attempts to restore affected windows. For a broken dock, run `npm run update:reset` from the installation folder. This moves the cache to a backup and restores the bundled UI, restarting the Prism daemon only if it was running. Preferences and the wallpaper library are preserved.

The signed cache lives in `%USERPROFILE%\.codex-prism\ui-update.json`. It is verified again at startup and ignored on a new base version. A signature verifies origin. The signed UI still runs code inside the client window. Install only trusted releases. Live updates cover compatible Prism UI scripts and styles. Updates that require a new service, file format, asset or launcher still need a full installation. See the [maintainer guide](./UPDATES.md).

On the v0.2.0 service the new Dot, title bar, team and clothing preferences use a dedicated window storage key, `codex-prism:view-v1`. If storage is unavailable, these choices only apply to the current window. They migrate into the regular settings file on the first settings save after a full installation of v0.2.1 or later.

### Uninstall

```powershell
# Remove daemon, scheduled task, Start Menu shortcut, and live injected UI (preserves ~/.codex-prism/wallpapers)
npm run uninstall:codex

# Full purge including saved wallpapers and config
node bin/codex-prism.mjs uninstall --purge
```

---

## Development & Verification

```powershell
npm test         # Unit tests (schema, CDP target filter, runtime bundle syntax, privacy gate)
npm run test:gates  # Privacy, security, and GPL-3.0 / NOTICE compliance check
npm run probe    # Read-only Codex Desktop DOM & CSS token probe
```

### Optional browser regression tests

The renderer suite uses `playwright-core` and an installed copy of Microsoft Edge. You can set `PRISM_BROWSER_PATH` to a Chromium executable. Tests use an isolated sample page and have no access to Codex conversations.

```powershell
npm install --no-save --package-lock=false playwright-core@1.66.0
npm run test:renderer
```

The suite compares rendered pixels in the sidebar and transcript with and without wallpaper, checks the composer footer at two window widths, simulates Chinese composition, selection, line breaks and scrolling, and checks attachments, palette changes, glass and task reactions.

---

## Security & Privacy Boundaries

- **Manual update requests** use HTTPS to GitHub and its release asset hosts. GitHub receives ordinary connection data such as the IP address. Requests contain no chats, configuration, wallpapers, account credentials or device identifiers. Prism adds no remote analytics or telemetry and leaves official Codex binaries and application requests unchanged.
- **Loopback CDP Allowlist**: Communicates only with verified official `OpenAI.Codex` loopback endpoints using a restricted set of Page and Runtime methods. On Windows, Wallpaper Engine playback also uses `DOM.setFileInputFiles` privately for the selected catalog video. A detached input in an isolated world supplies a file-backed Blob URL to the main player. No input is added to the page, no path comes from the UI, and no video is uploaded.
- **Clean Repo Separation**: User config and imported wallpapers live exclusively in `%USERPROFILE%\.codex-prism\` outside the repository.
