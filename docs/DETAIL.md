# Window topmost

A standalone DeepSeek Harness (DSH) plugin that adds an **Always on top: On/Off** (窗口置顶：开/关) button to the composer dock. It pins every visible DSH window above other windows, and restores normal stacking when switched off.

The plugin is only the button. The actual window control is a small local Python service listening on `127.0.0.1:38471`. It only accepts loopback origins (`dsh-app://app`, `http://127.0.0.1:*`, `http://localhost:*`), starts with topmost off, and never binds to a remote interface.

## UI

- Button label: `窗口置顶：开/关` (follows the DSH UI language; Chinese, English, Japanese, Spanish, French, German, Russian, Portuguese).
- The button polls `GET /state` every 5 seconds and posts to `POST /toggle`.
- The `窗口置顶` state is a runtime preference, not persisted by the plugin. Restarting the service or DSH returns the windows to normal stacking.

## Local service

Bundled under `server/`:

- `topmost_server.py` — Win32 loop, HTTP endpoints `GET /state`, `POST /toggle`, `POST /on`, `POST /off`.
- `run-topmost-hidden.vbs` — starts the server with the bundled `pythonw.exe` without a console window.

Setup on Windows:

1. Put `server/` in a fixed folder.
2. Run `wscript.exe //nologo "<that folder>\run-topmost-hidden.vbs"` (or create a Startup shortcut to it) so the service runs in the background.
3. Verify `GET http://127.0.0.1:38471/state` returns `{"enabled": false, "port": 38471}`.
4. Enable this plugin in DSH. The button appears under the composer.

If the button does nothing, check that the service is listening on port 38471 and that the log `_topmost_server.log` next to the parent of `server/` has no errors. Only the local HTTP endpoints above are used; no data leaves the machine.

## Limits

- Windows only (uses `SetWindowPos` / `GetWindowLongW` via ctypes).
- The service must be running; otherwise the button shows the last polled state and clicks are no-ops.
- DSH windows are found by the window-title text `DeepSeek Harness`.
- Topmost is shared by all DSH windows; there is no per-window choice.

## Install from a folder

Put the plugin folder in a stable location, then either use DSH → Plugins → Add plugin → choose the folder, or call `plugin_manager install_bundle` with the folder's absolute path. No build step is needed.

## License

MIT.
