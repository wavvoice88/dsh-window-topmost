# dsh-window-topmost

[中文](#中文) · [English](#english)

![icon](icon.svg)

## 中文

**让你的 DeepSeek Harness 窗口一直置顶。**

在输入框下面加一个「窗口置顶：开/关」按钮：点一下，所有 DSH 窗口保持在最上层；再点一下恢复正常。不依赖语音或其他插件。

### 安装

1. 下载本仓库（`Code` → `Download ZIP`）并解压。
2. 把 `server` 文件夹放到一个固定位置，运行一次 `wscript.exe //nologo "server\run-topmost-hidden.vbs"`，并让它开机后台启动（把启动命令做成 `shell:startup` 里的快捷方式）。
3. DSH → 插件 → 添加插件 → 选择 `dsh-window-topmost` 文件夹。
4. 确认 `http://127.0.0.1:38471/state` 能打开；输入框下方应出现「窗口置顶」按钮。

### 要求

- Windows
- DeepSeek Harness 桌面版（在 DSH 0.4.0-rc.1 上实测过）
- Python 3（DSH 自带的运行时即可）

### 使用

点按钮开/关。每次重开 DSH 后默认关闭。仅 Windows；只能整体开关所有 DSH 窗口。

更细的说明见 [docs/DETAIL.md](docs/DETAIL.md)。MIT，见 [LICENSE](LICENSE)。

## English

**Keep your DeepSeek Harness window always on top.**

Adds an **Always on top: On/Off** button under the composer. Click once to keep every DSH window above other windows; click again to restore normal stacking. No dependency on voice or other plugins.

### Install

1. Download this repo (`Code` → `Download ZIP`) and extract it.
2. Put the `server` folder in a fixed place, run `wscript.exe //nologo "server\run-topmost-hidden.vbs"` once, and make it start at login in the background (a shortcut in `shell:startup`).
3. DSH → Plugins → Add plugin → choose the `dsh-window-topmost` folder.
4. Check that `http://127.0.0.1:38471/state` opens; the button should appear under the composer.

### Requirements

- Windows
- DeepSeek Harness Desktop (tested with DSH 0.4.0-rc.1)
- Python 3 (DSH's bundled runtime works)

### Usage

Click to toggle. Off by default after each DSH restart. Windows only; toggles all DSH windows together.

See [docs/DETAIL.md](docs/DETAIL.md) for details. MIT, see [LICENSE](LICENSE).
