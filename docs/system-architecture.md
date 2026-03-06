# System Architecture

## Shell Overview

GooBar uses a hybrid shell:

- `Tauri + React` render the panel content.
- `tauri-nspanel` and Rust own the macOS-native tray and panel behavior.
- The shell stays anchored to the status bar instead of behaving like a generic popup window.

## Native Panel Path

- `src-tauri/src/shell/tray.rs` handles tray left-click and passes the tray icon rectangle into the panel geometry layer.
- `src-tauri/src/shell/panel.rs` converts the main window into an `NSPanel`, keeps it floating above normal windows, and ignores the opening click during the brief focus-loss grace period.
- `src-tauri/src/shell/panel_geometry.rs` computes the panel frame from the tray icon or cursor anchor, clamps size to the current monitor work area, and emits the logical anchor offset to the webview.

## Content Sizing Path

- `src/app/use-native-panel-shell.ts` listens for `shell-anchor-updated`, measures the rendered panel with `ResizeObserver`, and invokes `sync_panel_frame`.
- `src/app/app.tsx` mounts the onboarding panel inside an inline shell so content width and height can drive the native frame.
- `src/domains/auth/components/panel-shell.tsx` renders the shared anchored panel shell, header, and footer across auth and signed-in content.
- `src/domains/auth/components/onboarding-panel.tsx` orchestrates auth-first states and swaps into the signed-in service surface once onboarding completes.
- `src/styles/global.css` keeps the root transparent and hides overflow so the onboarding shell does not show scrollbars in the current layout.

## Drive Data Path

- `src-tauri/src/domains/drive/commands.rs` resolves enabled accounts from GooBar preferences and returns a compact Drive home payload for the webview.
- `src-tauri/src/integrations/gws/drive.rs` now calls `gws 0.7.0` through the currently authenticated account because the upstream CLI no longer exposes the older multi-account `--account` auth flow.
- `src/domains/drive/use-drive-home.ts` loads recent/search results after the signed-in panel renders, keeping panel open responsive while Drive data arrives asynchronously.
- `src/domains/drive/components/drive-home-panel.tsx` renders the signed-in Drive view, showing account-aware file rows and warnings while preserving the mock-derived compact layout.

## Auth Data Path

- `src-tauri/src/integrations/gws/install.rs` pins and installs `gws 0.7.0` into GooBar's app-owned support directory.
- `src-tauri/src/integrations/gws/auth.rs` drives browser OAuth through `gws auth login` and resolves the signed-in user through `gws auth status`.
- `src-tauri/src/integrations/gws/command_runner.rs` wraps the login command in a pseudo-terminal so GooBar can capture the OAuth URL, open the browser automatically, and log runtime auth diagnostics.
- `src-tauri/src/domains/auth/commands.rs` runs the blocking `gws` login work off the UI thread, then maps the authenticated user into GooBar's onboarding and ready-state payloads.

## Current UX Guarantees

- Left-clicking the status item opens GooBar directly under the tray icon.
- The panel includes a small top anchor cue that visually links the icon to the shell.
- The current onboarding panel sizes to content within native min/max bounds instead of defaulting to a fixed scrollable surface.
- Signed-in users can complete browser OAuth from the installed app and reach a real ready state backed by `gws`.
- Signed-in users land on a real Drive surface backed by `gws`, not a placeholder completion card.
