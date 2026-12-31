# 更新日志 · Changelog

## [v0.4.10](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.10) · 2026-12-31

### 设置页壁纸与用量胶囊修复

- 恢复新版 Codex 设置页右侧的壁纸。关闭壁纸后，设置页会恢复原生背景。
- 分叉对话和原对话即使共享同一轮消息，缓存命中率、输出速度和上下文用量也会各自显示。快速切换、使用远程主机或隐藏侧栏时，无法确认归属的读数显示为「—」。
- 回答 Codex 的问题时，当前输入框会临时收起用量胶囊和悬停详情，给问题卡片腾出空间。回答、跳过或关闭卡片后，胶囊会显示最新读数。

感谢 [@jjj-n](https://github.com/jjj-n) 提交分叉对话修复和回归测试 [#26](https://github.com/XiGuaOhh/codex-prism/pull/26)，并在 [#25](https://github.com/XiGuaOhh/codex-prism/issues/25) 中提供问题卡片的复现步骤和修复建议。

**更新方式**　v0.2.0 至 v0.4.9 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新** 获取以上修复，保留设置和壁纸。完整包还在 `doctor` 中增加了设置页背景检查。

[Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.10/Codex-Prism-v0.4.10-Windows.zip) · [Linux 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.10/Codex-Prism-v0.4.10-Linux.tar.gz)

### Settings wallpaper and usage capsule fixes

- Wallpapers now show through the main Settings pane in the new Codex layout. Turning wallpaper off restores the native background.
- Forks keep their own cache hit rate, output speed and context usage even when they share a turn with the original chat. If Prism cannot identify the chat during a quick switch, on a remote host or with the sidebar hidden, it shows a dash.
- While you answer a Codex question, the active composer hides its usage capsule and tooltip. The latest readings return when you answer, skip or close the question.

Thanks to [@jjj-n](https://github.com/jjj-n) for the fork fix and regression tests in [#26](https://github.com/XiGuaOhh/codex-prism/pull/26) and the detailed reproduction and suggested fix in [#25](https://github.com/XiGuaOhh/codex-prism/issues/25).

**Update**　On v0.2.0 through v0.4.9, press **Alt + Shift + P → System → Live UI updates → Check for updates**. Your settings and wallpapers are preserved. Full installations also add a Settings background check to `doctor`.

## [v0.4.9](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.9) · 2026-12-31

### 长对话滚动与新版 Codex 适配

- 减少滚动长对话时重复检查菜单、桌宠和页面布局的开销。轻量模式下，即使让视频壁纸继续播放，也能延后处理滚出视野的消息。
- 适配 Windows 版 Codex 26.1218.14179 的模型菜单。减少动效时仍可看清推理强度的彩色进度、刻度和滑块。
- 任务计时器会避开顶部菜单、标签页和 Prism 按钮。需要回答问题或批准操作时，任务会显示等待状态，继续后沿用原计时。文件数从 Codex 的修改摘要中读取。
- 改善壁纸上用户消息的可读性，保留语音按钮的原生样式。桌宠会让出「滚动到底部」按钮的点击区域。

**更新方式**　v0.2.0 至 v0.4.8 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，无需重装。更新会保留壁纸和设置。

[Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.9/Codex-Prism-v0.4.9-Windows.zip) · [Linux 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.9/Codex-Prism-v0.4.9-Linux.tar.gz)

### Smoother scrolling in long chats and support for the new Codex layout

- Prism checks menus, pets and page layout less often as you scroll through long chats. Lightweight Prism can defer work on recycled messages even when the video wallpaper keeps playing.
- The model picker in Codex 26.1218.14179 for Windows keeps its colored track, ticks and thumb visible when motion is reduced.
- The task clock stays clear of the menu, tabs and Prism button. Questions and approval requests show a waiting state and keep the same timer when work resumes. File counts come from Codex’s change summary.
- Prompts are easier to read over wallpapers. The voice button keeps its native appearance, and pets leave the scroll-to-bottom button clickable.

**Update**　On v0.2.0 through v0.4.8, press **Alt + Shift + P → System → Live UI updates → Check for updates**. Your wallpaper and settings are preserved.

## [v0.4.8](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.8) · 2026-12-29

### 轻量模式下的会话切换

- 在已打开的对话间切换时，Prism 会合并连续的界面更新，复用桌宠和画布。任务计时器和用量胶囊只在数值变化时更新文字。
- 切换后立即滚动侧栏，任务状态和桌宠也会跟随当前对话，无需等到滚动停止。
- 切回长对话时，原本在底部就继续贴底。正在翻看历史消息时，保留阅读位置。

感谢 [@stone1524](https://github.com/stone1524) 在 [#24](https://github.com/XiGuaOhh/codex-prism/pull/24) 中贡献会话切换优化和回归测试。

**更新方式**　v0.2.0 至 v0.4.7 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，无需重装。轻量模式可在「动效」中开启，更新会保留原来的开关设置。

[Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.8/Codex-Prism-v0.4.8-Windows.zip) · [Linux 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.8/Codex-Prism-v0.4.8-Linux.tar.gz)

### Switching chats in Lightweight Prism

- When you switch between cached chats, Prism groups consecutive updates and reuses the pet stage and its canvases. The task clock and usage indicators update their text only when values change.
- The task status and pets follow the active chat even if you start scrolling the sidebar immediately after switching.
- Long chats stay at the bottom if you were following the latest reply. If you were reading earlier messages, you keep your place.

Thanks to [@stone1524](https://github.com/stone1524) for the rendering improvements and regression test in [#24](https://github.com/XiGuaOhh/codex-prism/pull/24).

**Update**　On v0.2.0 through v0.4.7, use **Alt + Shift + P → System → Live UI updates → Check for updates**. You can enable Lightweight Prism under Motion. The update keeps your current settings.

## [v0.4.7](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.7) · 2026-12-27

### 调整壁纸参数时保持滚动位置

- 壁纸页显示 Wallpaper Engine 卡片时，拖动滑块或用方向键微调，面板都会停在原来的位置。可以连续调整底色遮罩、景深模糊、面板浓度、气泡浓度和对话蒙版。
- 再次点击「壁纸」页签仍可回到顶部。

感谢 [@jayjay9191](https://github.com/XiGuaOhh/codex-prism/pull/23) 修复滚动跳动并补充回归测试，感谢 [@jjj-n](https://github.com/XiGuaOhh/codex-prism/pull/22) 为高帧率视频导入补充限帧与原生播放测试。本次未改动视频播放逻辑。

**更新方式**　v0.2.0 至 v0.4.6 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，按提示应用即可，无需重装。

[Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.7/Codex-Prism-v0.4.7-Windows.zip) · [Linux 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.7/Codex-Prism-v0.4.7-Linux.tar.gz)

### Wallpaper sliders keep your place in the gallery

- When the Wallpaper Engine card is present, the gallery stays in place as you drag a slider or use the arrow keys. You can adjust tint, blur, panel opacity, bubble opacity and the chat mask in succession.
- Click the Gallery tab again to return to the top.

Thanks to [@jayjay9191](https://github.com/XiGuaOhh/codex-prism/pull/23) for the scroll fix and regression test, and to [@jjj-n](https://github.com/XiGuaOhh/codex-prism/pull/22) for covering both capped and native playback of high-frame-rate video imports. Video playback behavior is unchanged.

**Update**　On v0.2.0 through v0.4.6, use **Alt + Shift + P → System → Live UI updates → Check for updates**. No reinstall is needed.

## [v0.4.6](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.6) · 2026-12-25

### 桌宠自动避让追加指令

- Codex 回复时，如果追加指令在输入框上方排队，或刚出现在当前对话底部，桌宠会移到消息上方，避免挡住最后一行。
- 指令换行、移动或调整缩放时，桌宠会跟随调整。空间不足时暂时隐藏，空间恢复后重新出现。输入框和阅读位置保持不变。
- 流式回复期间复用已定位的气泡，减少重复查找和布局计算。

感谢 [@jjj-n](https://github.com/jjj-n) 贡献修复和回归测试，详见 [#20](https://github.com/XiGuaOhh/codex-prism/pull/20)。

**更新方式**　v0.2.0 至 v0.4.5 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，按提示应用即可，无需重装。

[Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.6/Codex-Prism-v0.4.6-Windows.zip) · [Linux 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.6/Codex-Prism-v0.4.6-Linux.tar.gz)

### Pets keep steering messages readable

- Pets move above queued instructions and the latest user bubble during an active response.
- Pets adjust as instructions wrap, move or change scale. They hide when space runs out and return when there is room, keeping the editor and scroll position stable.
- Streaming updates reuse the current bubble to reduce repeated lookups and layout reads.

Thanks to [@jjj-n](https://github.com/jjj-n) for the fix and regression tests in [#20](https://github.com/XiGuaOhh/codex-prism/pull/20).

**Update**　On v0.2.0 through v0.4.5, use **Alt + Shift + P → System → Live UI updates → Check for updates**. No reinstall is needed.

## [v0.4.5](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.5) · 2026-12-24

### 修复自发消息正文颜色

在棱镜和柔雾气泡中，部分 Markdown 正文仍沿用 Codex 原生文字颜色，导致暖炭等深色主题下出现难读的深蓝字。现在正文和使用同一文字颜色的引用会跟随气泡主题。经典气泡和原生链接样式保持不变。

**更新方式**　v0.2.0 至 v0.4.4 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，按提示应用即可，无需重装。

[Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.5/Codex-Prism-v0.4.5-Windows.zip) · [Linux 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.5/Codex-Prism-v0.4.5-Linux.tar.gz)

### Readable text in sent messages

Some Markdown in Prism and Mist bubbles kept the native text color, leaving dark blue text on dark backgrounds. Message text and references that share its color now follow the bubble theme. Classic bubbles and native link styling are unchanged.

**Update**　On v0.2.0 through v0.4.4, use **Alt + Shift + P → System → Live UI updates → Check for updates**. No reinstall is needed.

## [v0.4.4](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.4) · 2026-12-23

### 对话壁纸、文字和桌宠

- 修复新版 Codex 左侧有壁纸、对话区却是黑底的问题。关闭壁纸时恢复原生背景。
- 改善棱镜和柔雾气泡内部分自发消息的文字对比度，保留经典气泡和按钮原有样式。
- 字符波纹选择「全部」时，已有对话中也会缓慢刷新。打开摘要栏时，光效跟随对话区域调整大小。保留空闲暂停、轻量模式和系统减少动效设置。
- 桌宠开启时为末条消息多留 38 像素。翻看历史消息时保持原有阅读位置。

**更新方式**　v0.2.0 至 v0.4.3 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**。本次修复均包含在签名界面包中。想让波纹出现在已有对话中，请选 **外观 → 字符波纹 → 全部**。

[Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.4/Codex-Prism-v0.4.4-Windows.zip) · [Linux 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.4/Codex-Prism-v0.4.4-Linux.tar.gz)

### Conversation backgrounds, text and pets

- Restore wallpaper behind the conversation when newer Codex builds paint an opaque layer over it. Disabling wallpaper restores the native background.
- Improve contrast for dimmed prompt text in Prism and Mist bubbles. Classic bubbles and action buttons retain their original styling.
- With Character ripples set to All, existing conversations keep a slow animation between pointer movements. Effects follow the chat width when the summary panel opens and respect idle, lightweight and reduced motion settings.
- Leave 38 extra pixels above the composer for pets while preserving the reading position in older messages.

**Update**　On v0.2.0 through v0.4.3, use **Alt + Shift + P → System → Live UI updates → Check for updates**. All fixes are available in the signed UI package. Select **Appearance → Character ripples → All** to enable ripples in existing conversations.

## [v0.4.3](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.3) · 2026-12-23

### Windows 更新后重连与界面修复

- **Windows 完整升级**　修复 Codex 更新后端口文件缺失或过期，导致 Prism 无法接入的问题。优先读取原文件，必要时只尝试同一用户和会话中身份已核实的官方主进程。无法确认唯一端点时停止接入，不改写官方文件。[#19](https://github.com/XiGuaOhh/codex-prism/issues/19)
- **输入区**　用量条随输入框布局变化重新定位。单行文字与用量条争用空间时暂时收起用量条。首页附件把输入框挤出窗口时，热力图会让出空间，空间恢复后重新显示。[#12](https://github.com/XiGuaOhh/codex-prism/issues/12)
- **内置浏览器**　开启壁纸后，网页标记层保持透明。感谢 [@Y-hia](https://github.com/Y-hia) 贡献 [#17](https://github.com/XiGuaOhh/codex-prism/pull/17)。
- **图片预览**　预览期间暂时隐藏 Prism 悬浮入口，避免挡住关闭按钮。感谢 [@jjj-n](https://github.com/jjj-n) 贡献 [#18](https://github.com/XiGuaOhh/codex-prism/pull/18)。

**升级方式**　只需界面修复时，v0.2.0 至 v0.4.2 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**。若更新 Codex 后美化消失，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.3/Codex-Prism-v0.4.3-Windows.zip)，解压到长期保留的目录，在包含 `package.json` 的目录运行 `npm.cmd run install:codex`。无需卸载，保留设置与图库。[Linux 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.3/Codex-Prism-v0.4.3-Linux.tar.gz) 解压后运行 `node bin/codex-prism.mjs install`。

### Windows reconnection and UI fixes

- Windows can recover from a missing or stale port file after a Codex update. The fallback requires a single verified desktop endpoint for the current user and session. It leaves the original file untouched.
- Usage stats move or collapse to avoid covering the editor. The home heatmap makes room for attachments and the send controls.
- Browser annotations stay transparent with wallpaper enabled. Image previews keep the close button accessible. Thanks to @Y-hia and @jjj-n.

**Upgrade**　Use the signed live UI update for the interface fixes on v0.2.0 through v0.4.2. Windows reconnection requires the full ZIP and `npm.cmd run install:codex`.

[中文安装说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.4.3/README.zh-CN.md) · [Setup](https://github.com/XiGuaOhh/codex-prism/blob/v0.4.3/README.md) · [SHA-256](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.3/SHA256SUMS.txt) · [Compare](https://github.com/XiGuaOhh/codex-prism/compare/v0.4.2...v0.4.3)

## [v0.4.2](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.2) · 2026-12-21

### 顶部菜单与输入光标修复

- 修复 Prism 和客户端使用不同深浅主题时，顶部菜单文字与背景颜色过于接近、看起来像空白的问题。
- 修复调整界面缩放或字号后平滑光标偏离输入位置的问题，兼顾中文组词、换行和输入框内部滚动。无需重置字号。

**已有用户**　v0.2.0 至 v0.4.1 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，确认安装 v0.4.2 即可。签名界面包保留现有后台、设置和图库。

**完整安装**　[Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.2/Codex-Prism-v0.4.2-Windows.zip) 解压后运行 `npm.cmd run install:codex`。[Linux tar.gz](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.2/Codex-Prism-v0.4.2-Linux.tar.gz) 解压后运行 `node bin/codex-prism.mjs install`。均在包含 `package.json` 的目录执行。

### Application menu and typing caret fixes

- Keep application menu text readable when Prism and the desktop app use different light and dark themes.
- Align the smooth caret with the insertion point after zoom and font size changes, including IME composition and scrolling in multiline input.

On v0.2.0 through v0.4.1, open **Alt + Shift + P → System → Live UI updates → Check for updates** and confirm v0.4.2. The signed UI update keeps your installed background service, preferences and wallpaper library.

[中文安装说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.4.2/README.zh-CN.md) · [Setup](https://github.com/XiGuaOhh/codex-prism/blob/v0.4.2/README.md) · [SHA-256](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.2/SHA256SUMS.txt) · [Compare](https://github.com/XiGuaOhh/codex-prism/compare/v0.4.1...v0.4.2)

## [v0.4.1](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.1) · 2026-12-21

### 修复界面缩放后的用量条偏移

- 修复缓存、TPS 和上下文用量在界面缩放后偏离工具栏、遮挡模型按钮的问题。无需重置字号或缩放。空间不足时，用量条会另起一行。
- 修复缓存详情弹窗随页面缩放错位的问题，兼容显示和隐藏原生上下文圆环。

**已有用户**　v0.2.0 至 v0.4.0 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，确认安装 v0.4.1。无需逐版更新或重装。界面更新保留现有后台版本。

**完整安装**　[Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.1/Codex-Prism-v0.4.1-Windows.zip) 解压后运行 `npm.cmd run install:codex`。[Linux tar.gz](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.1/Codex-Prism-v0.4.1-Linux.tar.gz) 解压后运行 `node bin/codex-prism.mjs install`。均在包含 `package.json` 的目录执行。

### Usage bar alignment at different zoom levels

The usage bar now follows the composer’s zoom and leaves the model picker clickable. The cache details popup accounts for page zoom independently. The fix works with the native context ring shown or hidden.

On v0.2.0 through v0.4.0, open **Alt + Shift + P → System → Live UI updates → Check for updates** and confirm v0.4.1. The signed UI update keeps your installed background service.

[中文安装说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.4.1/README.zh-CN.md) · [Setup](https://github.com/XiGuaOhh/codex-prism/blob/v0.4.1/README.md) · [SHA-256](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.1/SHA256SUMS.txt) · [Compare](https://github.com/XiGuaOhh/codex-prism/compare/v0.4.0...v0.4.1)

## [v0.4.0](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.4.0) · 2026-12-21

### Linux 桌面端支持

感谢 [@Coooood147](https://github.com/Coooood147) 在 [#16](https://github.com/XiGuaOhh/codex-prism/pull/16) 中贡献 Linux 支持和 Ubuntu 实机验证。

- 新增应用菜单入口和登录自启动，重新安装时保留已关闭的自启动设置。适配 Linux 菜单栏、侧栏及对话上下边缘的壁纸过渡。
- 普通入口已打开客户端时，Prism 保留会话并提示手动重开。通知不可用时依次尝试 Zenity、KDialog 和 xmessage，弹窗工具启动后立即报错会切换到下一个。
- [下载 Linux 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.0/Codex-Prism-v0.4.0-Linux.tar.gz)，使用 Node.js 22+ 和原生桌面客户端。解压后在包含 `package.json` 的目录运行 `node bin/codex-prism.mjs install`，无需 sudo。保存工作并完全退出客户端，再从应用菜单启动 **Codex (Prism)**。首次启动会在本机回环地址开启随机调试端口，请仅在可信环境中使用。

**Windows**　已使用 v0.3.11 可继续使用。需要升级时，请解压 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.0/Codex-Prism-v0.4.0-Windows.zip) 到长期保留的目录，运行 `npm.cmd run install:codex`。设置与图库保留。新版启动器和后台需要完整安装，本次不提供界面热更新包。Wallpaper Engine 集成仍仅支持 Windows。

### Linux desktop support

Thanks to @Coooood147 for the native launcher, XDG autostart, wallpaper transitions and Ubuntu testing in #16. Reinstallation respects disabled autostart. If notifications fail, Prism tries desktop dialogs in sequence and skips helpers that fail immediately. Running sessions stay open.

**Linux**　Extract the Linux archive and run `node bin/codex-prism.mjs install` as your desktop user with Node.js 22+ and the native desktop app. Save your work, quit the app fully and open **Codex (Prism)** from the applications menu. The launcher opens a random loopback debugging port. Use it only in a trusted environment.

**Windows**　You can stay on v0.3.11. To upgrade, extract the Windows ZIP and run `npm.cmd run install:codex`. This release requires a full installation and has no live UI package. Wallpaper Engine remains Windows-only.

[中文安装说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.4.0/README.zh-CN.md) · [Setup](https://github.com/XiGuaOhh/codex-prism/blob/v0.4.0/README.md) · [SHA-256](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.4.0/SHA256SUMS.txt) · [Compare](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.11...v0.4.0)

## [v0.3.11](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.11) · 2026-12-21

### 用量显示与输入响应

- 模型名称变长或工具栏宽度变化时，缓存、TPS 和上下文用量会重新定位。空间不足时另起一行，保留模型按钮的点击区域。
- 开启自适应帧率时，输入和中文组词期间推迟部分装饰计算。关闭打字暂停后，动态壁纸可继续播放。
- 完整安装后，Wallpaper Engine 缓存场景在自适应帧率开启且对应暂停选项关闭时，输入或滚动期间降至最高 16 帧/秒。跳过损坏帧、缓和突然增亮，并减少繁忙时误重载。

**界面热更新**　v0.2.0 至 v0.3.10 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，直接更新用量显示和输入优化。

**完整升级**　如需 Wallpaper Engine 后台改进，请[下载 Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.11/Codex-Prism-v0.3.11-Windows.zip)，解压到长期保留的目录，在包含 `package.json` 的目录运行 `npm.cmd run install:codex`。无需卸载，保留设置和图库。

### Composer layout and input responsiveness

- Usage stats move when the model picker changes width and wrap onto a separate row when space runs out.
- Adaptive FPS defers decorative work during typing and IME composition. Wallpapers keep playing when typing pause is off.
- The full Windows upgrade caps cached Wallpaper Engine scenes at 16 fps while typing or scrolling with adaptive FPS on and the corresponding pause option off. It also skips damaged frames, softens brightness spikes and tolerates delayed heartbeats.

Use **Alt + Shift + P → System → Live UI update** on v0.2.0 through v0.3.10 for the UI fixes. For Wallpaper Engine improvements, extract the Windows ZIP and run `npm.cmd run install:codex` next to `package.json`. Settings and wallpapers are preserved.

[安装说明 / Setup](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.11/README.zh-CN.md) · [SHA-256](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.11/SHA256SUMS.txt) · [对比 v0.3.10 / Compare](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.10...v0.3.11)

## [v0.3.10](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.10) · 2026-12-21

### Wallpaper Engine 壁纸支持 · Windows

**本版需要完整升级。** [下载 Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.10/Codex-Prism-v0.3.10-Windows.zip)，解压到长期保留的目录，在包含 `package.json` 的目录运行 `npm.cmd run install:codex`。无需卸载旧版，保留设置和图库。使用 Git 的用户可在干净的 main 分支运行 `git pull --ff-only` 后重新安装。本版不提供界面热更新附件。

- 按 **Alt + Shift + P → 壁纸**，先开启图库壁纸，再从 Wallpaper Engine 区域选择兼容的场景、视频或本地项目。支持省电循环、实时播放和独立音频开关，重启后恢复上次选择。场景需先运行 Steam 版 64 位 Wallpaper Engine。
- 大视频按需读取，兼容的高码率 WebM 使用小段循环缓冲。竖屏视频在横屏窗口自动适配。网页项目只读取兼容的本地预设视频或预览图，不执行网页脚本。
- 功能默认关闭。未安装或没有兼容壁纸时自动隐藏，普通图库照常使用。无需另装 Python 或 FFmpeg。

### Wallpaper Engine support for Windows

**Full installation required.** Extract the [Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.10/Codex-Prism-v0.3.10-Windows.zip) into a permanent folder and run `npm.cmd run install:codex` next to `package.json`. Existing settings and wallpapers are preserved. This release has no live UI package.

Open **Alt + Shift + P → Wallpaper**, enable the gallery and choose a compatible wallpaper. Scenes require the 64-bit Steam edition of Wallpaper Engine to be running. Choose an energy-saving loop or live playback and control audio separately. Large videos load on demand. Web projects use supported local video presets or previews only. The integration is optional and hidden when no compatible items are available.

[安装说明 / Setup](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.10/README.zh-CN.md) · [SHA-256](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.10/SHA256SUMS.txt) · [对比 v0.3.9 / Compare](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.9...v0.3.10)

## [v0.3.9](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.9) · 2026-12-20

### 渲染优化与 Windows 更新恢复

- **界面热更新**　壁纸模糊为 0 时跳过滤镜。任务岛和桌宠工作台都不显示详情时，减少任务扫描。输入框边缘光效复用已测量的位置和画布。感谢 [@wmy5555 的 PR #13](https://github.com/XiGuaOhh/codex-prism/pull/13)。
- **Windows 完整版**　Codex 更新后自动重启时，如果 Prism 在同一次更新中连续两次检测到无法连接，Prism 会询问是否重新打开 Codex。默认选「否」，90 秒不操作也会跳过。选择「是」后，请保存工作并在 10 分钟内从托盘退出。Prism 不会强制关闭 Codex。在此期间意外退出也可能触发一次重开。若检测到你已自行重开，则跳过恢复。感谢 [@Ghost1827 的 PR #14](https://github.com/XiGuaOhh/codex-prism/pull/14)。

### 如何更新

- 只需渲染优化，v0.2.0 至 v0.3.8 可按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.9**。保留设置和壁纸，支持一次离线回退。
- 首次安装或需要更新恢复，请解压 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.9/Codex-Prism-v0.3.9-Windows.zip)，在包含 `package.json` 的目录运行 `npm.cmd run install:codex`。无需先卸载。详见[中文说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.9/README.zh-CN.md)。

### English

Prism skips the wallpaper filter at zero blur and reduces repeated scans for task details and composer lighting. The full Windows build adds an optional recovery prompt after Codex updates.

If Prism cannot connect after Codex restarts for an update, two checks for the same update trigger a prompt. No is the default. The prompt times out after 90 seconds. If you choose Yes, save your work and quit Codex from the tray within 10 minutes. Prism never forces Codex to close. Any exit during that window, including a crash, can trigger one restart. Recovery is skipped if Prism detects that Codex has already reopened.

On v0.2.0 through v0.3.8, use **Alt + Shift + P → System → Live UI updates → Check for updates → Install v0.3.9** for rendering improvements. For a new installation or Windows update recovery, follow the [full installation guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.9/README.md).

[SHA-256](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.9/SHA256SUMS.txt) · [对比 v0.3.8 / Compare](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.8...v0.3.9)

## [v0.3.8](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.8) · 2026-12-19

修复了 [Issue #5](https://github.com/XiGuaOhh/codex-prism/issues/5) 中单行输入框的平滑光标偏长、偏下问题。首页和会话底部的光标现在都按文字行居中。感谢 @Swimming520 提供对比截图并复测。

### 如何更新

- **已安装 v0.2.0 至 v0.3.7**　按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.8**。保留原后台、设置和壁纸，支持一次离线回退。
- **首次安装**　下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.8/Codex-Prism-v0.3.8-Windows.zip)，按[中文说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.8/README.zh-CN.md)安装。

### English

Fixed a tall, low smooth caret in empty single-line composers on the home screen and at the bottom of conversations. Thanks to @Swimming520 for the comparison screenshots and follow-up testing.

On v0.2.0 through v0.3.7, use **Alt + Shift + P → System → Live UI updates → Check for updates → Install v0.3.8**. Settings and wallpapers are preserved. For a first installation, follow the [Windows guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.8/README.md).

[SHA-256](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.8/SHA256SUMS.txt) · [对比 v0.3.7 / Compare](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.7...v0.3.8)

## [v0.3.7](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.7) · 2026-12-19

开始新一轮、切回会话或唤醒窗口时，用量胶囊可以继续显示当前会话上次的有效读数。Codex 原生圆环默认保留，想只用胶囊时可单独隐藏圆环。

### 对话用量

- **会话隔离**　上下文、缓存命中率和 TPS 按主机及会话分别保留。独立窗口没有侧栏也能恢复。无法确认读数归属时显示「—」，避免借用其他对话的数据。悬停「缓存」可对照会话累计和本次请求。
- **原生圆环**　按 **Alt + Shift + P → 外观 → 对话用量**，打开「隐藏原生上下文圆环」。这个开关与「上下文胶囊」相互独立。隐藏后原位置不会拦截点击，Codex 仍提供原生控件时，悬停胶囊上的「上下文」可以查看详情。
- **上下文估算**　优先采用原生圆环的读数。没有圆环时，根据能确认所属轮次的最近一次请求用量和模型上下文容量估算。
- **性能与隐私**　三个指标与悬停详情共用一次轮次查询。胶囊只在当前窗口内存中保留最近读数，重载后重新采样。不读取聊天正文或会话文件，不增加网络请求。

### 已安装 v0.2.0 至 v0.3.6

按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.7** 并确认。已热更新过的用户也可直接升级，无需逐版安装或手动下载 JSON。签名界面包会更新主窗口和独立窗口，保留原后台、设置和壁纸。

面板支持一次离线回退。如果面板打不开，可在原安装目录运行 `npm.cmd run update:reset` 备份更新缓存并恢复自带界面。

### 首次安装或完整升级

下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.7/Codex-Prism-v0.3.7-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.7/SHA256SUMS.txt)）。适用于 Windows 商店版 Codex Desktop，需要 Node.js 22 或更高版本。解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　以下命令适用于原仓库的 `main` 分支，且 `git status --short` 没有输出。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.7
npm.cmd run stop
git merge --ff-only v0.3.7
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。保留新安装目录，不要从旧目录再次卸载。

**开始菜单图标变成白纸**　可单独下载并双击 [Repair-Prism-Icon.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.7/Repair-Prism-Icon.cmd)，运行一次后重新打开开始菜单。无需重装或使用管理员权限。

**商店版 Codex 安装在其他盘**　如果旧版 Prism 一直等待连接，可完整升级或使用 [Repair-Prism-Drive.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.7/Repair-Prism-Drive.cmd)。界面热更新保留原后台，不会改动 Windows 启动文件。

### English

The capsule can restore context, cache hit rate and TPS for the active conversation after a new turn, a chat switch or sleep. Detached windows work without a sidebar. The native ring stays visible by default. To hide it independently, open **Alt + Shift + P → Appearance → Conversation usage → Hide native context ring**. Hover Context for native details when available. If the ring is absent, Prism can estimate context usage from the latest verified report.

**On v0.2.0 through v0.3.6**, open **Alt + Shift + P → System → Live UI updates → Check for updates**. Choose **Install v0.3.7** and confirm. This works after earlier live updates, preserves your service, settings and wallpapers, and supports one offline rollback.

For a new installation, download the [Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.7/Codex-Prism-v0.3.7-Windows.zip) and follow the [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.7/README.md). A [standalone icon repair tool](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.7/Repair-Prism-Icon.cmd) is also available.

### 贡献者 · Contributors

感谢 [@LHN-xiao-hai-tun](https://github.com/LHN-xiao-hai-tun) 在 [PR #10](https://github.com/XiGuaOhh/codex-prism/pull/10) 中改进用量保留、上下文估算、悬停详情和胶囊间距。Thanks to @LHN-xiao-hai-tun for the usage capsule improvements in #10.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.7/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.7/README.md) · [对比 v0.3.6](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.6...v0.3.7)

## [v0.3.6](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.6) · 2026-12-18

首页可以在输入框上方显示 Token 用量热力图。写下一条消息时，当前任务继续计时。切回虚拟桌面后，桌宠也会保持原来的堆叠。

### 界面热更新

- **首页用量热力图**　默认关闭。在 **Alt + Shift + P → 外观 → 用量热力图** 开启后，按本地日期汇总实时用量，最多保留 365 天的 Token 总数和会话次数。多窗口去重，可单独隐藏、暂停或清空。统计为估算值，不读取历史对话，不保存会话标识，不上传。
- **空输入框**　平滑光标按当前文字行的字号对齐，修复光标过高、贴近底边的问题。
- **任务胶囊**　输入草稿时，「停止」变成「引导」或「排队」仍会跟踪正在进行的任务。自动滚动期间也能识别任务开始和结束。
- **桌宠**　切换虚拟桌面或最小化时，释放画布并保留堆叠和摆件。恢复可见时立即补画。

### Windows 安装与恢复

- **跨盘安装**　修复商店版 Codex 安装在其他盘时 Prism 一直等待连接的问题。旧版可单独下载并双击 [Repair-Prism-Drive.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.6/Repair-Prism-Drive.cmd)。它只更新已识别的原版 Prism 校验文件并保留备份。若未找到安装目录，可把工具放到原 Prism 的 `package.json` 旁运行。
- **商店更新后 Prism 没有显示**　完整安装后，从 **Codex (Prism)** 启动时如果已有窗口但未发现已验证的端口，可手动重试一次。先等 Codex 启动，仍未恢复时请保存工作，从托盘退出后再点「重试」。默认取消，两分钟后提示自动关闭。Prism 不会强制关闭 Codex。
- 上述两项涉及 Windows 后台或快捷方式。界面热更新不改动它们。跨盘修复工具仅处理跨盘识别。

### 已安装 v0.2.0 至 v0.3.5

按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.6** 并确认。已热更新过的用户也可直接升级，无需逐版安装或手动下载 JSON。签名界面包会更新主窗口和独立窗口，保留原后台、设置和壁纸。

面板支持一次离线回退。如果面板打不开，可在原安装目录运行 `npm.cmd run update:reset` 备份更新缓存并恢复自带界面。

### 首次安装或完整升级

下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.6/Codex-Prism-v0.3.6-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.6/SHA256SUMS.txt)）。适用于 Windows 商店版 Codex Desktop，需要 Node.js 22 或更高版本。解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　以下命令适用于原仓库的 `main` 分支，且 `git status --short` 没有输出。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.6
npm.cmd run stop
git merge --ff-only v0.3.6
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。保留新安装目录，不要从旧目录再次卸载。

**开始菜单图标变成白纸**　可单独下载并双击 [Repair-Prism-Icon.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.6/Repair-Prism-Icon.cmd)，运行一次后重新打开开始菜单。无需重装或使用管理员权限。

### English

The optional home heatmap sits above the composer. Enable it in **Appearance → Usage heatmap** to start local daily estimates. It keeps up to 365 days of token totals and session counts without scanning past chats, saving session IDs or uploading data. This update also aligns the empty editor caret, keeps task feedback while drafting or scrolling and preserves pet stacks across desktop switches.

**On v0.2.0 through v0.3.5**, open **Alt + Shift + P → System → Live UI updates → Check for updates**. Choose **Install v0.3.6** and confirm. This works after earlier live updates, preserves your service, settings and wallpapers, and supports one offline rollback.

For a Store installation on another drive, use the [standalone drive repair](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.6/Repair-Prism-Drive.cmd) or install the full ZIP. The new shortcut offers one manual retry if Codex is already running without a verified port. It requires a full installation and never forces Codex to quit.

For a new installation, download the [Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.6/Codex-Prism-v0.3.6-Windows.zip) and follow the [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.6/README.md). A [standalone icon repair tool](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.6/Repair-Prism-Icon.cmd) is also available.

### 贡献者 · Contributors

感谢 [@jjj-n](https://github.com/XiGuaOhh/codex-prism/pull/2) 的桌宠修复、[@wmy5555](https://github.com/XiGuaOhh/codex-prism/pull/4) 的任务反馈修复、[@walker95478](https://github.com/XiGuaOhh/codex-prism/pull/6) 的快捷方式重试，以及 [@kanalia7355](https://github.com/XiGuaOhh/codex-prism/pull/9) 的跨盘识别方案和回归检查。

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.6/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.6/README.md) · [对比 v0.3.5](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.5...v0.3.6)

## [v0.3.5](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.5) · 2026-12-18

同时运行多个会话时，任务进度、计时和用量会跟随当前对话。切换窗口后，等待确认的任务也能恢复提示。

### 本次修复

- **等待确认**　修复切换会话、替换输入框或唤醒窗口后，确认提示消失或留在其他会话的问题。
- **用量与计时**　侧栏选中项更新较晚时，优先按当前轮次匹配，避免旧会话的缓存命中率覆盖新会话。Codex 的开始时间晚到时，会校正计时并同步到同一任务的其他窗口。
- **长任务**　优先回收后台已结束的记录，避免累计收到 64 轮后台任务后，当前任务的计时归零。缺少会话归属的短编号只在当前视图计时，防止独立窗口串用计时。
- **滚动与失焦**　持续滚动期间新启动的任务也能显示确认、失败、停止和完成。开启失焦节能时，输入框扫光暂停，任务进度继续更新。

### 已安装 v0.2.0 至 v0.3.4

按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.5** 并确认。已热更新过的用户也可直接升级，无需逐版安装或手动下载 JSON。签名界面包会更新主窗口和独立窗口，保留原后台、设置和壁纸。

面板支持一次离线回退。如果面板打不开，可在原安装目录运行 `npm.cmd run update:reset` 备份更新缓存并恢复自带界面。

### 首次安装或完整升级

下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.5/Codex-Prism-v0.3.5-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.5/SHA256SUMS.txt)）。适用于 Windows 商店版 Codex Desktop，需要 Node.js 22 或更高版本。解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　以下命令适用于原仓库的 `main` 分支，且 `git status --short` 没有输出。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.5
npm.cmd run stop
git merge --ff-only v0.3.5
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。保留新安装目录，不要从旧目录再次卸载。

**开始菜单图标变成白纸**　可单独下载并双击 [Repair-Prism-Icon.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.5/Repair-Prism-Icon.cmd)，运行一次后重新打开开始菜单。无需重装或使用管理员权限。

### English

Task progress, elapsed time and usage now follow the active conversation even when the sidebar updates late. Pending approvals survive chat switches and window wake-up. Background turns no longer evict the visible task’s timer. When Codex supplies a start time, it corrects the estimate across windows. Tasks started during scrolling show their status, and the input glow respects the setting to pause effects on blur.

**On v0.2.0 through v0.3.4**, open **Alt + Shift + P → System → Live UI updates → Check for updates**. Choose **Install v0.3.5** and confirm. This works after earlier live updates, preserves your service, settings and wallpapers, and supports one offline rollback.

For a new installation, download the [Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.5/Codex-Prism-v0.3.5-Windows.zip) and follow the [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.5/README.md). A [standalone icon repair tool](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.5/Repair-Prism-Icon.cmd) is also available.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.5/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.5/README.md) · [对比 v0.3.4](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.4...v0.3.5)

## [v0.3.4](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.4) · 2026-12-18

切换会话后，顶部任务胶囊会接着计时。即使滚动对话或切到其他窗口，也能及时看到任务是否需要确认、已完成、已停止或出错。

### 本次修复

- **顶部任务胶囊**　持续滚动或窗口失去焦点时，任务状态仍会更新。任务结束后停表并自动收起。窗口可见时，进度动画继续运行，视频和光效仍按节能设置暂停。最小化休眠和减少动效设置继续生效。
- **多会话计时**　每个会话的每轮任务独立计时。切换对话、重建输入框、唤醒窗口或在独立窗口打开同一任务时，计时会包含离开期间的用时。新一轮任务重新起表。
- **本机同步**　优先使用 Codex 提供的开始时间，否则从 Prism 首次看到该任务运行时算起。同一台电脑上的窗口只交换经哈希处理的标识和时间，计时记录仅保存在内存里。关闭全部窗口后记录清除。无法识别轮次时仅在当前界面计时。

### 已安装 v0.2.0 至 v0.3.3

按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.4** 并确认。已热更新过的用户也可直接升级，无需逐版安装或手动下载 JSON。签名界面包会更新主窗口和独立窗口，保留原后台、设置和壁纸。

面板支持一次离线回退。如果面板打不开，可在原安装目录运行 `npm.cmd run update:reset` 备份更新缓存并恢复自带界面。

### 首次安装或完整升级

下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.4/Codex-Prism-v0.3.4-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.4/SHA256SUMS.txt)）。适用于 Windows 商店版 Codex Desktop，需要 Node.js 22 或更高版本。解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　以下命令适用于原仓库的 `main` 分支，且 `git status --short` 没有输出。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.4
npm.cmd run stop
git merge --ff-only v0.3.4
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。保留新安装目录，不要从旧目录再次卸载。

**开始菜单图标变成白纸**　可单独下载并双击 [Repair-Prism-Icon.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.4/Repair-Prism-Icon.cmd)，运行一次后重新打开开始菜单。无需重装或使用管理员权限。

### English

The task indicator now updates during scrolling and while the window is out of focus. It stops timing and dismisses after the task ends. Each turn keeps its own elapsed time across conversation switches, editor rebuilds and detached windows. Prism uses the start time from Codex when available, otherwise the first time it saw the task running. Timing records stay in memory on this device.

**On v0.2.0 through v0.3.3**, open **Alt + Shift + P → System → Live UI updates → Check for updates**. Choose **Install v0.3.4** and confirm. This works after earlier live updates, preserves your service, settings and wallpapers, and supports one offline rollback.

For a new installation, download the [Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.4/Codex-Prism-v0.3.4-Windows.zip) and follow the [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.4/README.md). A [standalone icon repair tool](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.4/Repair-Prism-Icon.cmd) is also available.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.4/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.4/README.md) · [对比 v0.3.3](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.3...v0.3.4)

## [v0.3.3](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.3) · 2026-12-16

**开始菜单里的 Codex (Prism) 变成了白纸图标？** 下载并双击 [Repair-Prism-Icon.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Repair-Prism-Icon.cmd)，运行一次后重新打开开始菜单。无需重装 Prism，也无需管理员权限。

### 已安装 Prism

- **只修图标**　可直接使用上面的独立工具。它从本机商店版 Codex 读取图标，保留快捷方式名称、启动参数和自定义图标。只处理当前用户的开始菜单入口，不改动官方应用、桌面副本或任务栏固定项。
- **v0.2.0 至 v0.3.2 热更新**　按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.3** 并确认。已热更新过的用户也可继续升级。原后台保留，**系统 → 开始菜单图标** 会提供独立工具的下载入口。需要修复白纸图标时，请额外运行一次工具。
- **回退**　签名界面包会同时更新主窗口和独立窗口，保留设置和壁纸。面板支持一次离线回退，已修好的图标会保留。如果面板打不开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复自带界面。

### 首次安装或完整升级

下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Codex-Prism-v0.3.3-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/SHA256SUMS.txt)）。适用于 Windows 商店版 Codex Desktop，需要 Node.js 22 或更高版本。完整安装会把图标保存在 `%USERPROFILE%\.codex-prism\CodexPrism.ico`。商店清理旧版本目录后仍可使用这份副本。需要刷新时，选择 **系统 → 开始菜单图标 → 修复图标**。

解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　以下命令适用于原仓库的 `main` 分支，且 `git status --short` 没有输出。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.3
npm.cmd run stop
git merge --ff-only v0.3.3
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。保留新安装目录，不要从旧目录再次卸载。

### English

**Blank Start menu icon?** Download and double-click [Repair-Prism-Icon.cmd](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Repair-Prism-Icon.cmd) once, then reopen Start. It uses the installed app icon and preserves custom icons. No reinstall or administrator account is required.

**On v0.2.0 through v0.3.2**, open **Alt + Shift + P → System → Live UI updates → Check for updates**. Choose **Install v0.3.3** and confirm. The signed UI keeps your existing service, settings and wallpapers. Run the separate tool from **System → Start menu icon** to repair a blank shortcut. One offline UI rollback is available and keeps the repaired icon.

**Full installations** save an independent icon and support **System → Start menu icon → Repair icon** directly. Use the [Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Codex-Prism-v0.3.3-Windows.zip) for new installations or the updated service.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.3/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.3/README.md) · [对比 v0.3.2](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.2...v0.3.3)

## [v0.3.2](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.2) · 2026-12-15

**v0.2.0 至 v0.3.1 均可直接热更新。** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.2** 并确认。已经热更新过的用户也可以继续升级，无需手动下载 JSON。

### 新对话字符波纹

- 打字、中文选词、划过左栏或静置时，新对话的背景字符仍会缓慢变化。鼠标回到对话区时，字符会继续跟随指针。
- 滚动期间暂缓绘制，停稳后自动恢复。已有对话保留原来的按需绘制方式。
- 在 **外观 → 字符波纹** 选择「新对话」或「全部」。使用「顺滑」或「灵动」模式，保持光效强度大于 0，并关闭 Prism 轻量模式。系统的减少动态效果设置仍然有效。

### 更清楚的开关说明

- 「输入优先」改为「打字时暂停视频」，「滚动冻结壁纸」改为「滚动时暂停视频」。动效页会说明触发条件和恢复时机。原有设置及视频暂停策略保持不变。
- 五个页签的开关都增加了悬停说明和屏幕阅读器描述，支持中英文。

### 热更新与回退

先完成正在进行的壁纸导入。确认更新后，Prism 会验证签名、版本和文件清单，再切换主窗口和独立对话窗口。看到界面版本 **v0.3.2** 即完成。设置和壁纸保留，后台仍显示原版本。

可以在同一面板离线回退一次，恢复更新前的界面。若面板无法打开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复该安装包自带的界面。

### 首次安装或完整升级

首次安装、v0.1.x 及更早版本，或需要新版后台和诊断工具时，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.2/Codex-Prism-v0.3.2-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.2/SHA256SUMS.txt)）。适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。

解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时使用以下方式。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.2
npm.cmd run stop
git merge --ff-only v0.3.2
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。请保留新安装目录，不要从旧目录再次卸载。

### English

On v0.2.0 through v0.3.1, press **Alt + Shift + P → System → Live UI updates → Check for updates**, choose **Install v0.3.2** and confirm. The signed UI update includes both changes. Settings and wallpapers are preserved. One offline rollback is available. New installations and versions earlier than v0.2.0 need the Windows ZIP.

New chat characters keep moving slowly while you type, compose text, move over the sidebar or pause to read. They resume automatically after scrolling. Select **Look → Character ripples → New chat** or **All** in Smooth or Ultra mode with Lightweight Prism off.

Hover over any switch for an explanation. The Motion tab now spells out when video pauses and resumes. Video preferences are unchanged.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.2/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.2/README.md) · [对比 v0.3.1](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.1...v0.3.2)

## [v0.3.1](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.1) · 2026-12-15

**v0.2.0 至 v0.3.0 均可直接热更新。** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.1** 并确认。已经热更新过的用户也可以继续升级，无需手动下载 JSON。

### 侧栏与对话滚动

- **侧栏**　快速划过列表时，暂缓桌宠常规动画，保留悬停和选中高亮、毛玻璃及输入框折射。划过列表不会唤醒静置中的桌宠。
- **对话**　从滚轮输入开始合并连续滚动。视频壁纸保持当前帧，停稳后继续播放，减少在左栏与正文之间切换时的反复启停。正文滚动时保留输入框底色、透明度与基础模糊。
- **长对话**　滚动中减少对新加载消息的重复检查，合并用量胶囊的布局计算，停下后显示最新数据。

以上优化沿用原有设置。**动效 → 自适应帧率** 控制快速划过左栏时的保护和滚动时的桌宠动画。**动效 → 智能节能 → 滚动冻结壁纸** 控制视频定格。输入框内部滚动不会单独触发。

### 热更新与回退

先完成正在进行的壁纸导入。确认更新后，Prism 会验证签名、版本和文件清单，再切换主窗口和独立对话窗口。看到界面版本 **v0.3.1** 即完成。设置和壁纸保留，后台仍显示原版本。

可以在同一面板离线回退一次，恢复更新前的界面。若面板无法打开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复该安装包自带的界面。

### 首次安装或完整升级

首次安装、v0.1.x 及更早版本，或需要新版后台和诊断工具时，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.1/Codex-Prism-v0.3.1-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.1/SHA256SUMS.txt)）。适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。

解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时使用以下方式。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.1
npm.cmd run stop
git merge --ff-only v0.3.1
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。请保留新安装目录，不要从旧目录再次卸载。

### English

On v0.2.0 through v0.3.0, press **Alt + Shift + P → System → Live UI updates → Check for updates**, choose **Install v0.3.1** and confirm. The signed UI update includes all performance changes. Settings and wallpapers are preserved. You can restore the previous UI once offline. New installations and versions earlier than v0.2.0 need the Windows ZIP.

Prism now groups rapid sidebar and thread scrolling into one pause for video wallpaper. It defers routine pet animation, repeated message checks and usage layout work while you scroll. Sidebar highlights and base glass blur stay visible. The existing **Adaptive frame rate** and **Freeze while scrolling** switches control this behavior.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.1/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.1/README.md) · [对比 v0.3.0](https://github.com/XiGuaOhh/codex-prism/compare/v0.3.0...v0.3.1)

## [v0.3.0](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.3.0) · 2026-12-15

**v0.2.0、v0.2.1、v0.2.2、v0.2.3 均可直接热更新。** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.3.0** 并确认。已热更新过的用户也可以继续升级，无需手动下载 JSON。

### 新增对话用量

- **对话用量**　在原生上下文圆环旁显示上下文占比、缓存命中率和区间输出速度。三项可在「外观」中独立开关。
- **缓存详情**　默认显示会话累计命中率，可切换到本次请求。悬停或聚焦「缓存」可对照两项命中率、已缓存和总输入 token 数。
- **窄窗口**　空间不足时，用量胶囊移到输入框底部，避免遮挡模型和发送按钮。
- **数据范围**　只使用当前窗口已有的用量回报。TPS 包含工具与等待时间，样本不足时显示「—」。用量不落盘。

三项默认开启。按 **Alt + Shift + P → 外观 → 对话用量** 可分别关闭，或将缓存统计范围改成「本次请求」。会话累计按 Codex 回报的累计缓存输入 token 数除以累计输入 token 数计算。首次打开、切换对话或从休眠恢复后，请等待新的用量回报。

### 热更新与回退

先完成正在进行的壁纸导入。确认更新后，Prism 会验证签名、版本和文件清单，再切换主窗口和独立对话窗口。看到界面版本 **v0.3.0** 即完成。设置和壁纸保留，后台仍显示原版本。

可以在同一面板离线回退一次，恢复更新前的界面。若面板无法打开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复该安装包自带的界面。

### 首次安装或完整升级

首次安装、v0.1.x 及更早版本，或需要新版后台和诊断工具时，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.0/Codex-Prism-v0.3.0-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.0/SHA256SUMS.txt)）。适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。

解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时使用以下方式。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.3.0
npm.cmd run stop
git merge --ff-only v0.3.0
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。请保留新安装目录，不要从旧目录再次卸载。

### English

On v0.2.0 through v0.2.3, press **Alt + Shift + P → System → Live UI updates → Check for updates**, choose **Install v0.3.0** and confirm. All new features are available through the signed UI update. You can restore the previous UI once offline. New installations and earlier versions need the Windows ZIP.

Open **Appearance → Conversation usage** to customize the context capsule, cache hit rate and output speed. Cache defaults to the session total. Hover or focus Cache for both session and latest request counts. TPS includes waits between usage reports. A dash means insufficient data. Usage samples stay in memory.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.0/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.3.0/README.md) · [对比 v0.2.3](https://github.com/XiGuaOhh/codex-prism/compare/v0.2.3...v0.3.0)

## [v0.2.3](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.2.3) · 2026-12-15

**v0.2.0、v0.2.1、v0.2.2 均可直接热更新。** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.2.3** 并确认。之前已热更新过的用户也可继续升级，无需手动下载 JSON。

### 界面更新

- **左侧栏**　划过列表时跳过桌宠位置测量和输入框光效更新。对话高亮短暂淡入，移开后立即清除。开启「滚动冻结壁纸」时，左栏滚动也会暂停视频壁纸。
- **桌宠**　从后台深度休眠恢复时，先把伙伴放到编队位置，再开启行走过渡。保留拖动、编队和休眠节能。
- **布局**　隐藏的旧侧栏不再挤掉当前导航的磨砂。新版侧栏单独绘制背景，避免改变固定浮层的位置。固定面板持续跟踪延迟显示的标题栏，并忽略透明缓存页。
- **更新提示**　补充网络、下载和回退提示。检查更新仍由用户手动发起，安装前需确认并通过签名校验。

### 完整包新增功能

- **更新服务**　区分本机版本领先、连接超时和访问被拒。手动检查或确认下载时，遇到 HTTP 502、503、504 且服务器未指定重试时间，会在原超时内最多重试一次。
- **完整包工具**　兼容检查覆盖主窗口和独立对话窗口，检查无效模糊、缺失底色和未知侧栏结构。修复通过 Windows 联接目录运行文件检查时静默跳过的问题。

界面热更新不替换后台或命令行工具。v0.2.2 的旧版检查工具不识别独立磨砂层，更新界面后可能误报 `sidebarBlur`。请使用对应版本完整包中的检查工具复核。

### 热更新与回退

先完成正在进行的壁纸导入。确认更新后，Prism 会验证签名、版本和文件清单，再切换主窗口和独立对话窗口。看到界面版本 **v0.2.3** 即完成。设置和壁纸保留，后台仍显示原版本。

可以在同一面板离线回退一次，恢复更新前的界面。若面板无法打开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复该安装包自带的界面。

### 首次安装或完整升级

首次安装、v0.1.x 及更早版本，或需要新版后台和诊断工具时，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.3/Codex-Prism-v0.2.3-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.3/SHA256SUMS.txt)）。适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。

解压到长期保留的新目录，在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令。无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时使用以下方式。有本地改动请保留原目录并使用完整包。任一步骤失败时请停止后续操作。

```powershell
git fetch origin tag v0.2.3
npm.cmd run stop
git merge --ff-only v0.2.3
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。请保留新安装目录，不要从旧目录再次卸载。

### English

Smoother sidebar hover and scrolling, stable companion placement after wake, and better pinned Dock alignment when a header reappears. Sidebar glass now renders on a separate layer to keep popovers in place.

On v0.2.0, v0.2.1 or v0.2.2, press **Alt + Shift + P → System → Live UI updates → Check for updates**, choose **Install v0.2.3** and confirm. Existing settings and wallpapers stay in place. You can restore the previous UI once offline.

New installations, earlier versions, network retries, detailed error reporting and multi-window diagnostics require the full Windows ZIP. The v0.2.2 probe can report a false `sidebarBlur` warning after a live UI update.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.3/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.3/README.md) · [对比 v0.2.2](https://github.com/XiGuaOhh/codex-prism/compare/v0.2.2...v0.2.3)

## [v0.2.2](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.2.2) · 2026-12-15

**v0.2.0 和 v0.2.1 均可直接热更新。** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.2.2** 并确认。已经从 v0.2.0 热更新到 v0.2.1 的用户也可继续升级，无需重装或手动下载 JSON。

### 这次更新了什么

- **左侧栏**　适配 Codex Desktop 26.1212 的新布局。启用壁纸时，侧栏恢复设定的面板透明度和磨砂效果。轻量模式仍会关闭模糊，旧版布局不会重复叠加背景。
- **对话高亮**　鼠标移入左栏的普通对话时整行微亮。选中对话在两种标记下都保留渐变和左侧光条，悬停时不重复叠色。
- **固定面板**　切换对话时跟随可见标题栏，避免右侧按钮被 Prism 面板遮挡。窄窗口仍使用浮层。
- **兼容性检查（完整包）**　`npm run probe` 现在会报告展开的侧栏缺少磨砂、侧栏结构无法识别或固定面板与标题栏重叠。

### 热更新与回退

先完成正在进行的壁纸导入。确认更新后，Prism 会下载 `codex-prism-ui.json`，验证维护者签名、版本和文件清单，再切换主窗口与独立对话窗口。看到界面版本 **v0.2.2** 即完成。原有设置、壁纸和后台版本保持不变。

同一面板支持一次离线回退，可恢复到更新前的界面。若面板无法打开，在原安装目录运行 `npm.cmd run update:reset` 可备份更新缓存并恢复该安装包自带的界面。

### 首次安装、v0.1.x 及更早版本

下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.2/Codex-Prism-v0.2.2-Windows.zip)（[SHA-256 校验值](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.2/SHA256SUMS.txt)），解压到长期保留的新目录。适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。在包含 `package.json` 的目录打开 PowerShell，依次运行以下命令，无需先卸载。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git 升级**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时执行以下命令。若有本地改动，请保留原目录并使用完整包。若某一步失败，请停止后续步骤。

```powershell
git fetch origin tag v0.2.2
npm.cmd run stop
git merge --ff-only v0.2.2
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。请保留新安装目录，不要从旧目录再次卸载。

### English

Restores the sidebar tint and blur on Codex Desktop 26.1212. Hovering a chat highlights the row. Selected chats keep their gradient and accent stripe with either selection marker. Pinned panels now leave room for the visible header when switching chats.

On v0.2.0 or v0.2.1, press **Alt + Shift + P → System → Live UI updates → Check for updates**, choose **Install v0.2.2** and confirm. You can restore the previous UI once offline. New installations, earlier versions and the updated read-only compatibility probe require the full Windows ZIP.

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.2/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.2/README.md) · [对比 v0.2.1](https://github.com/XiGuaOhh/codex-prism/compare/v0.2.1...v0.2.2)

## [v0.2.1](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.2.1) · 2026-12-14

**正在用 v0.2.0？** 按 **Alt + Shift + P → 系统 → 界面热更新 → 检查更新**，选择 **更新到 v0.2.1** 并确认。看到界面版本 **v0.2.1** 就完成了。无需重装、退出 Codex 或手动下载 JSON。

首次安装、v0.1.x 及更早版本，或面板没有「界面热更新」时，请下载 [Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.1/Codex-Prism-v0.2.1-Windows.zip)。适用于 Windows 版 Codex Desktop（MSIX），完整安装需要 Node.js 22 或更高版本。

### 这次更新了什么

- **Dot 背景适配**　修复深浅色主题下聊天区盖住壁纸、头像下方出现黑色渐变、输入框底部出现实色横条的问题。保留底部 16 像素间距，头像名牌改用半透明主题色。Dot 与主聊天区共用壁纸，不会多开一路视频。
- **沉浸式标题栏**　在「外观」中选择通透、磨砂或沉浸。沉浸模式下菜单常驻，鼠标移入或键盘聚焦时提亮。磨砂只处理菜单区域，开启轻量模式时停用这层模糊。开启「失焦自动节能」后，切到其他窗口时也会暂停模糊。
- **桌宠自由编队**　在「伙伴」里点头像任选 1～4 只。拖动名字或用左右方向键调整出场顺序，点名字设为领队。领队负责任务动作，互动图鉴显示它的经验。可以只选紫猫和小龙，也可以让蓝鲸单独出场。关闭后恢复原来的单只、双宠或全员预设。
- **全员冬装**　紫猫有粉色耳罩，小龙有金色风镜和绿色围巾，蓝鲸有针织帽，Clawd 保留红色套装。可逐只选择冬装。「打字落雪」独立开关，关掉落雪也能穿冬装。

「外观」里的 Dot 背景适配和沉浸式标题栏默认开启，均可单独关闭。不会自动打开壁纸或更换原有阵容。自由编队默认关闭。旧版已开启「冬装与打字落雪」的用户会保留两项效果。

### v0.2.0 如何热更新与回退

1. 先完成正在进行的壁纸导入。只有手动点击「检查更新」才会访问 GitHub。确认后，Prism 会下载签名界面包，核对版本、文件清单和维护者签名，再切换已连接的主窗口和独立对话窗口。壁纸可能短暂重新加载。
2. 在「系统 → 界面热更新」查看 **v0.2.1**。热更新只替换界面，安装目录和后台仍显示 **v0.2.0** 属于正常现象。原有主题、壁纸和常规设置保留。新增外观、编队和冬装选项由 Prism 在本机窗口存储中保存，回退后不影响旧版的冬装开关。以后改用 v0.2.1 完整包，在面板首次保存设置时会一并迁入本机配置。
3. 想恢复旧界面，可在同一位置点 **回退到 v0.2.0** 并确认，支持一次离线回退。面板无法打开时，在原安装目录运行 `npm.cmd run update:reset`，将更新缓存移到备份，恢复该安装包自带的界面。完整安装 v0.2.1 后，这条命令恢复的是 v0.2.1。
4. 如果 GitHub 暂时限流或下载失败，稍后再检查，或使用下方完整包。校验失败时请保留原版，勿手动替换缓存。

### 新装或从更早版本升级

**使用 ZIP**　将完整包解压到一个新的、长期保留的目录。在解压后的 `codex-prism` 文件夹中确认能看到 `package.json`，打开 PowerShell，依次运行以下命令。无需先卸载，也无需运行 `npm install`。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**使用 Git**　仅在原仓库的 `main` 分支且 `git status --short` 没有输出时使用以下方式。如有本地改动，保留原目录并使用 ZIP。若某一步失败，请停止后续步骤。

```powershell
git fetch origin tag v0.2.1
npm.cmd run stop
git merge --ff-only v0.2.1
npm.cmd run install:codex
npm.cmd run status
```

从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统** 确认版本。若仍看不到面板，先保存工作，从系统托盘完全退出 Codex，再用此入口启动。仍有问题可在新安装目录运行 `npm.cmd run doctor`。

请保留新安装目录。升级前可备份 `%USERPROFILE%\.codex-prism\config.json` 和同目录下的 `wallpapers`。不要运行 `--purge` 或从旧目录再次卸载，以免清除数据或移除新的启动入口。

### 附件怎么选

| 文件 | 用途 |
| --- | --- |
| [Codex-Prism-v0.2.1-Windows.zip](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.1/Codex-Prism-v0.2.1-Windows.zip) | 完整安装，包含界面、后台和内置资源 |
| `codex-prism-ui.json` | 供面板自动下载并验签，普通用户无需手动打开或导入 |
| [SHA256SUMS.txt](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.1/SHA256SUMS.txt) | 完整包和签名界面包的 SHA-256 校验值 |

[中文使用说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.1/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.1/README.md) · [对比 v0.2.0](https://github.com/XiGuaOhh/codex-prism/compare/v0.2.0...v0.2.1)

### English

**On v0.2.0**, open **Alt + Shift + P → System → Live UI updates → Check for updates**. Choose **Install v0.2.1** and confirm. The UI version changes to v0.2.1 while the installed service stays at v0.2.0. Use **Restore v0.2.0** for one offline rollback. If the Dock fails to open, run `npm.cmd run update:reset` in your installation folder to restore the bundled UI.

This release fixes wallpaper coverage at the top and bottom of Dot, adds three title bar styles, lets you choose and reorder one to four pets, and adds individual winter outfits and a separate typing snow switch. Dot background and Immersive title bar start enabled. Your current lineup and winter preference are preserved. The v0.2.0 service keeps its existing configuration. New UI preferences stay in local window storage until your first settings save after a full v0.2.1 installation.

**New installations and v0.1.x or earlier** need the Windows ZIP and Node.js 22+. Extract it into a permanent folder, open PowerShell next to `package.json`, and run `npm.cmd run install:codex` followed by `npm.cmd run status`. Launch **Codex (Prism)** from Start. Keep the new folder. No uninstall or purge is needed.

## [v0.2.0](https://github.com/XiGuaOhh/codex-prism/releases/tag/v0.2.0) · 2026-12-14

**从 v0.1.x 或更早的源码版升级，请先完整安装一次。** 旧版没有新版更新器，无法从面板直接升级。已用 Git 安装的用户可以更新原目录。两种方式都保留原有配置和壁纸图库。

[下载 Windows 完整包](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.0/Codex-Prism-v0.2.0-Windows.zip) · [中文说明](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.0/README.zh-CN.md) · [English guide](https://github.com/XiGuaOhh/codex-prism/blob/v0.2.0/README.md)

适用于 Windows 版 Codex Desktop（MSIX），需要 Node.js 22 或更高版本。安装无需额外执行 `npm install`。

### 本版更新

- **手动热更新与离线回退**。在「系统」里检查 GitHub 正式版，确认后下载。Prism 会核对发布签名、版本和文件清单，待各窗口通过检查后再保存。启动和空闲时不自动检查。
- **减少菜单开合时的停顿**。修复模型、完全访问和额度等菜单展开时，输入框、玻璃光效和桌宠可能被误判为已移除并反复重建的问题。鼠标移入菜单时，暂停背后的跟随绘制。
- **五项智能节能开关**。「动效 → 智能节能」新增按需渲染、智能视频降帧、滚动冻结壁纸、失焦自动节能和输入优先。默认开启，可分别关闭。内置「极光流光」静读时可切到 30 帧，交互后恢复 60 帧，播放速度不变。
- **原生主题导出**。在「外观 → 原生主题导出」复制配色。只想用配色也可以直接打开完整包中的 `native-themes.html`，离线选择主题，无需安装 Prism。
- **安装和恢复更稳妥**。改进中文路径兼容性，停止守护进程超时时中止操作，避免误关其他程序。加强本机连接校验，并跳过宠物和扩展子窗口。

### 旧用户怎么升级

先完成正在进行的壁纸导入。无需卸载旧版，也不用清空配置。建议先备份 `%USERPROFILE%\.codex-prism\config.json` 和同目录下的 `wallpapers` 文件夹。**请勿使用 `--purge`，它会清除本地数据。**

#### 方式一 · 之前下载了 ZIP，或不确定自己怎么安装的

1. 下载 [Codex-Prism-v0.2.0-Windows.zip](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.0/Codex-Prism-v0.2.0-Windows.zip)，完整解压到一个新的长期保留目录。首次安装也使用这套步骤。
2. 打开解压后的 `codex-prism` 文件夹，确认能看到 `package.json`，在这里打开 PowerShell。
3. 运行下方两条命令。第一条会停止旧版 Prism 后台并把启动入口指向新目录，第二条查看状态。

```powershell
npm.cmd run install:codex
npm.cmd run status
```

**请保留新目录。** 确认新版正常后再整理旧目录。此时无需从旧目录运行卸载命令，以免移除新版使用的启动入口。

#### 方式二 · 之前通过 Git 克隆了仓库

在原仓库打开 PowerShell，先确认 `git branch --show-current` 输出 `main`，且 `git status --short` 没有输出。若有本地改动、分支不同或下面的命令报错，请停止后续步骤，改用方式一并保留原目录。

```powershell
git fetch origin tag v0.2.0
git merge --ff-only v0.2.0
npm.cmd run install:codex
npm.cmd run status
```

### 怎么确认升级成功

- 从开始菜单打开 **Codex (Prism)**，按 **Alt + Shift + P → 系统**。看到「界面热更新」和 **v0.2.0** 即表示新版已加载。
- 如果状态是 `waiting-for-codex`，请从上述入口启动。如果状态是 `bare-codex-running` 或面板没有出现，请先保存工作，从系统托盘彻底退出 Codex，再从 **Codex (Prism)** 重开。仍有问题可在新目录运行 `npm.cmd run doctor`。

### 以后如何更新和回退

后续兼容的界面版本可在 **系统 → 界面热更新 → 检查更新** 中手动确认安装。首次成功热更新后才会出现回退按钮，可离线恢复上一版。涉及后台程序、配置格式或资源变更的版本仍需完整安装。

若后续热更新导致面板打不开，在安装目录运行 `npm.cmd run update:reset` 可恢复当前安装包自带的界面，并保留设置与壁纸。此命令不会将 v0.2.0 降级到 v0.1.x。

Codex Prism 是非官方扩展，完整版使用本机调试接口。手动检查和下载会访问 GitHub，更新请求不包含聊天内容、个人配置、壁纸文件或账户凭证。

<details>
<summary>English · What changed and how to upgrade</summary>

#### One full installation is required

This release introduces the updater. Existing installations need the complete v0.2.0 package once. It supports Codex Desktop for Windows (MSIX) and Node.js 22 or newer.

Download the [Windows ZIP](https://github.com/XiGuaOhh/codex-prism/releases/download/v0.2.0/Codex-Prism-v0.2.0-Windows.zip), extract it into a new permanent folder, and open PowerShell in the `codex-prism` folder containing `package.json`. Run the following commands.

```powershell
npm.cmd run install:codex
npm.cmd run status
```

If you installed with Git, start in a clean `main` checkout. Run `git fetch origin tag v0.2.0` and `git merge --ff-only v0.2.0` before the two commands above. If your checkout has local changes or cannot fast-forward, keep it intact and use the ZIP in a separate folder.

Keep the new folder in place. The installer reuses your settings and wallpapers. Back up `config.json` and `wallpapers` under `%USERPROFILE%\.codex-prism` first. Skip the old uninstaller and avoid `--purge`.

Launch **Codex (Prism)** from Start and check **Alt + Shift + P → System → Live UI updates** for **v0.2.0**. If the dock is missing, save your work, quit Codex from the system tray and reopen it from that shortcut.

#### Highlights

- Manual GitHub checks, publisher signatures, multi-window health checks and one offline rollback after a successful live update.
- Fewer redraws when opening and closing model, permission and usage menus.
- Five independent power controls and a 30 fps reading mode for Prism Spectrum.
- Native theme export and an offline palette picker in `native-themes.html`.
- Safer service shutdown, stricter local endpoint checks and improved support for Chinese installation paths.

Future compatible UI releases can be installed from the dock. Changes to the daemon, assets or configuration format still require a full installation. If a live update breaks the dock, run `npm.cmd run update:reset` from the installation folder to restore its bundled interface. This does not downgrade the installation.

</details>
