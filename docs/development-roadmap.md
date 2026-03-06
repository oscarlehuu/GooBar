# Development Roadmap

## Current Status

- Product: GooBar is now in shell/account-bootstrap plus first signed-in service-surface phase.
- Shell milestone: in progress, with the shipped native-panel refinement now covering onboarding, auth account selection, and a Drive-focused signed-in home.
- Next product milestone: finish signed-in polish for Drive, then move into Gmail quick triage.

## Recent Progress

### 2026-03-06

- Completed the native tray-anchored panel positioning needed for the OpenUsage-style menu bar shell.
- Fixed the remaining mixed-DPI and multi-monitor tray anchoring drift by converting tray clicks through macOS global mouse coordinates before monitor selection.
- Replaced the older connector-stem treatment with a fused top anchor cue that stays visually attached to the status item.
- Moved the onboarding shell closer to the menu bar by measuring from the visible surface and adding the native chrome allowances back into the outer frame.
- Toned the panel chrome toward a more native menu bar utility feel without losing the anchored shell cue.
- Realigned auth onboarding so GooBar keeps Google sign-in as the primary CTA and launches browser OAuth directly from the app-managed `gws` flow.
- Verified the shipped refinement with `bun x tsc --noEmit`, `bun run test`, and `bun run build`.
- Ported the mock panel styling into the live onboarding and account-selection flow without changing the current Rust-backed auth state machine.
- Replaced the signed-in placeholder with a real Drive home that loads recent/search results from enabled accounts through GooBar's managed `gws` integration.
- Fixed the installed-app auth flow so GooBar auto-opens the Google browser OAuth URL, runs the blocking `gws` login off the UI thread, and reaches the signed-in ready state.
- Upgraded GooBar's managed `gws` runtime from `0.6.3` to `0.7.0` and aligned the app with the new single-account `auth status` flow.
- Verified the new signed-in Drive surface with `cargo check --manifest-path src-tauri/Cargo.toml` in addition to the frontend checks.
- Rebuilt GooBar's native binary, refreshed the installed `/Applications/GooBar.app` executable, and relaunched the app so QA now targets the current shell code.

## Immediate Next Steps

- Finish manual visual QA for anchored open/close behavior against the new Drive-loaded signed-in state, especially on a second monitor.
- Keep tray-open performance lightweight while Gmail and Calendar surfaces are added beside Drive.
- Continue smoothing account bootstrap and re-auth behavior on top of the working `gws 0.7.0` single-account auth flow.
- Decide the next signed-in navigation step: Drive-only home now versus shared multi-service tabs when Gmail arrives.
