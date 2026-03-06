# Project Changelog

## 2026-03-06

### Added

- Added a real Drive signed-in home that queries recent/search file metadata from enabled accounts through GooBar's managed `gws` binary.
- Added a small frontend Drive domain with a dedicated API bridge, loading hook, compact file list, and a focused signed-in panel surface.
- Added a Rust Drive domain and `get_drive_home` Tauri command so the webview can request Drive metadata without owning integration logic.
- Added a Drive home unit test to lock the signed-in surface and browser-open behavior.

### Fixed

- Restored the native menu bar feel for GooBar's shell by positioning the panel directly under the tray icon before showing it.
- Fixed mixed-DPI and multi-monitor tray anchoring by mapping tray clicks through macOS global mouse coordinates instead of window-relative cursor state.
- Replaced the older connector-stem treatment with a fused top anchor cue so the panel still reads as attached to the status item without looking like a generic popup.
- Tightened the onboarding shell against the menu bar by sizing from the visible panel surface and then adding the native chrome allowances needed for the outer frame.
- Softened the panel chrome, gradients, and surface treatment so the shell reads more like a native menu bar utility than a stylized floating card.
- Reframed auth onboarding so `Connect Google account` stays the primary action and browser OAuth remains the visible first-run flow.
- Updated GooBar's OAuth setup copy so sign-in reads as an app-managed browser flow instead of a local import-driven setup.
- Fixed the connect CTA so GooBar captures the `gws` login URL, opens the browser automatically, and survives the localhost callback path.
- Reworked the onboarding and account-selection layout to match the approved mock direction while keeping the current auth-first state machine intact.
- Replaced the old signed-in success placeholder with an actionable Drive surface so GooBar no longer dead-ends after onboarding.
- Fixed the installed-app Google auth path so GooBar opens the browser from `gws`, survives the localhost callback, and reaches the signed-in ready state.
- Upgraded GooBar's managed `gws` binary from `0.6.3` to `0.7.0` and updated the integration to use the new single-account `auth status` model.

### Impact

- Tray open now feels closer to a native macOS utility.
- Panel placement now stays tied to the clicked status item more reliably on scaled and secondary displays.
- The anchor now reads as fused into the panel surface instead of hanging from a separate stem.
- The onboarding shell sits closer to the menu bar while still resizing to content within monitor bounds.
- The overall shell chrome feels quieter and more native in the menu bar context.
- First-run auth now matches the intended product story: connect first, import only when the current build still needs local OAuth setup.
- Clicking `Connect Google account` now opens browser OAuth directly from the installed app-managed `gws` flow.
- Signed-in users now land on a useful Drive view instead of a passive ready state.
- GooBar now matches the current `gws` single-account auth runtime instead of relying on removed multi-account commands.

### Verification

- Passed `bun x tsc --noEmit`.
- Passed `bun run test`.
- Passed `bun run build`.
- Passed `cargo check --manifest-path src-tauri/Cargo.toml`.
- Passed a fresh native binary build with `CARGO_TARGET_DIR=/tmp/goobar-target cargo build --manifest-path src-tauri/Cargo.toml --offline`.
- Replaced `/Applications/GooBar.app/Contents/MacOS/goobar` with the fresh build and relaunched GooBar for QA.
