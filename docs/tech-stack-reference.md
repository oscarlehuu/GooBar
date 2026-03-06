# GooBar Tech Stack Reference

## Source Of Truth

This document is the source of truth for GooBar's technical direction.

All agents must read this file before making architecture or UI shell decisions.

For release, distribution, updater, and repo-model decisions, also read:

- `./docs/release-and-update-strategy.md`

## Final Stack Direction

GooBar should follow an `OpenUsage-style` architecture:

- `Tauri 2`
- `React + TypeScript` for the content UI
- `Vite`
- `Tailwind CSS`
- `shadcn/ui`
- `Radix UI`
- `Framer Motion`
- `Rust` on the native side
- `tauri-nspanel` or an equivalent macOS-native bridge for panel behavior
- `gws` as the Google Workspace integration layer
- `bun` as the default JavaScript package manager and script runner
- lightweight file-based persistence for early auth/bootstrap state

This is **not** a pure Tauri tray-window app.

This is a hybrid:
- Tauri renders the app content
- macOS-native panel behavior drives the shell experience

## Frontend Stack Rule

Default frontend stack:

- `React`
- `Vite`
- `Tailwind CSS`
- `shadcn/ui`
- `Radix UI`
- `Framer Motion`

Default JavaScript tooling:

- `bun install`
- `bun run test`
- `bun run build`
- `bun run dev`
- `bun run tauri dev`

Do not switch package managers casually.

Only use `pnpm`, `npm`, or `yarn` if there is a concrete compatibility blocker and the reason is documented.

## Backend Stack Rule

Treat Tauri/Rust as the local backend of the app.

Use:
- `Tauri 2` commands and plugins
- `Rust` modules organized by domain
- small focused crates chosen per need

Do not introduce a backend framework by default.

That means:
- no web-style backend framework for local app logic
- no artificial server architecture inside the desktop app
- no ORM by default

Preferred backend approach for v1:
- `tokio` for async work
- `serde` and `serde_json` for models and parsing
- `thiserror` and/or `anyhow` for error handling
- `tracing` for structured logs
- simple app-owned file persistence for auth/bootstrap state first
- move to `rusqlite` when durable domain cache becomes real product state

Use libraries per concern, not a heavy framework.

Important nuance:
- domain modules may use internal service-style helpers where Rust code benefits from it
- the architecture is still domain-first, not framework-first

Do not add remote backend infrastructure in v1 unless a feature truly requires it.

## Structure Rule

The codebase should be organized around product domains.

Expected root concepts:
- `domains`
- `integrations`
- `shell`
- `shared`
- `app`
- `storage`

Avoid root-level patterns like:
- `services`
- `controllers`
- `repositories`

Exception:
- internal domain-local helpers or `services` modules are allowed inside a domain when they make the code clearer
- the restriction is against using those generic layers as the global architecture

## Data And State Rule

Use privacy-strict defaults.

Rules:
- `gws` owns credentials and token lifecycle
- Rust/Tauri owns durable app state, storage, and integration orchestration
- React owns transient UI state
- cache minimal metadata first, not raw content
- redact account and content identifiers in logs when possible
- never log secrets or raw tokens

This separation is mandatory for auth, account preferences, Gmail data, Drive data, and notification state.

Current implementation note:
- auth bootstrap uses app-owned/local env-provided OAuth client config, app-managed `gws` install/runtime state, and GooBar-owned account preferences
- this is acceptable for the current phase because durable cache complexity is still low

## Verification Rule

Every meaningful change should leave a working verification path.

Default expectation:
- dependencies installed
- app can run locally for the affected area
- verification command is known
- UI changes have at least a short QA note
- prefer repo scripts like `bun run test`, `bun run build`, and `bun run tauri ...` when they exist

Do not stop at code generation if the user still cannot verify the result.

## Distribution Rule

Do not treat the public repo as the source repo.

GooBar should use:
- a private source repo for code, secrets, CI, and signing
- a public distribution repo for changelog, issues, releases, updater metadata, and later public download presence

This repo model is mandatory unless the user explicitly changes it.

## Performance Rule

Use strict performance defaults.

Rules:
- panel open path must stay lightweight
- do not block UI on `gws` work
- keep polling conservative
- avoid dependency bloat
- prefer incremental and cached loading
- treat tray open, startup, polling, and notifications as hot paths

## Critical UX Requirement

The GooBar window must feel anchored to the status bar icon.

That means:
- the panel opens from the tray icon area
- the panel is positioned directly under the status item
- the UI visually reinforces the anchor with a small top arrow or equivalent cue
- clicking outside should dismiss it like a native menu bar utility
- it should feel attached to the status bar, not like a random floating app window

This native feeling is a hard requirement.

If a solution only opens a normal popup window, it is not good enough.

## Why This Direction

Why not pure SwiftUI:
- SwiftUI gives the strongest native shell behavior
- but GooBar also benefits from richer and faster-moving UI work that is easier in web UI

Why not pure Tauri:
- pure Tauri tray + window behavior does not automatically give a native-feeling anchored menu bar panel
- it tends to feel like a popup window unless macOS-native shell behavior is added

Why this hybrid:
- native-feeling shell
- richer custom UI
- strong iteration speed for the product surface
- still keeps the app macOS-first

## Reference Implementation

Use `OpenUsage` as the primary architectural reference for shell behavior:

- Repo: https://github.com/robinebers/openusage
- Frontend stack reference: `package.json`
- Tauri window config reference: `src-tauri/tauri.conf.json`
- Panel behavior reference: `src-tauri/src/panel.rs`
- Tray anchoring reference: `src-tauri/src/tray.rs`

What matters from that reference:
- transparent undecorated panel-like window
- native panel conversion on macOS
- tray click drives panel position
- panel visibility is tied to menu bar interaction patterns

Do not cargo-cult the whole app.

Only copy the shell pattern:
- tray icon
- anchored panel
- native-feeling open/close behavior

## Pinned Upstream References

These references should guide implementation decisions:

- OpenUsage pinned shell reference:
  - repo at commit `83e018206e7f5b7d1ce047067fe510c68ebb6aa2`
  - https://github.com/robinebers/openusage/tree/83e018206e7f5b7d1ce047067fe510c68ebb6aa2
  - https://github.com/robinebers/openusage/blob/83e018206e7f5b7d1ce047067fe510c68ebb6aa2/package.json
  - https://github.com/robinebers/openusage/blob/83e018206e7f5b7d1ce047067fe510c68ebb6aa2/src-tauri/tauri.conf.json
  - https://github.com/robinebers/openusage/blob/83e018206e7f5b7d1ce047067fe510c68ebb6aa2/src-tauri/src/panel.rs
  - https://github.com/robinebers/openusage/blob/83e018206e7f5b7d1ce047067fe510c68ebb6aa2/src-tauri/src/tray.rs
- Tauri tray docs:
  - https://v2.tauri.app/es/learn/system-tray/
- Tauri window customization docs:
  - https://v2.tauri.app/ko/learn/window-customization/
- `tauri-nspanel`:
  - https://github.com/ahkohd/tauri-nspanel
- Apple `NSPanel` docs:
  - https://developer.apple.com/documentation/appkit/nspanel
- Apple `NSStatusBar` docs:
  - https://developer.apple.com/documentation/appkit/nsstatusbar
- Google Workspace CLI:
  - https://github.com/googleworkspace/cli

## Shell Rules

Agents must preserve these shell rules:

- status bar is the primary entry point
- panel open/close behavior should feel like a Mac utility, not a browser app
- the shell should be macOS-specific where needed
- content UI can be custom and expressive
- shell behavior takes priority over frontend convenience

If there is a conflict:
- prefer the macOS-native interaction model over a simpler cross-platform Tauri approach

## Google Integration Rules

Use `gws` as the first integration layer for Google Workspace features.

In early versions:
- call `gws` from the local app
- parse structured output into GooBar models
- avoid building direct API clients unless there is a clear need
- treat `gws` as an app-managed dependency, not a user-managed prerequisite

Current pinned runtime:
- GooBar currently pins `gws 0.7.0`
- auth discovery should use `gws auth status` rather than the removed multi-account `auth list`/`auth default` flow from older releases
- agents should expect the upstream CLI auth model to be single-account for now unless GooBar intentionally layers its own multi-account orchestration later

`gws` availability rule:
- GooBar should check whether `gws` is available before Google-dependent flows
- if `gws` is missing, GooBar should guide or perform installation itself
- the default user experience should not require terminal-based manual installation
- manual installation is fallback only if automated setup truly cannot run

Do not let Google integration concerns weaken the shell UX.

The shell experience is part of the product, not a cosmetic detail.

## V1 Architecture Shape

Keep v1 minimal:

1. Tauri shell app
2. macOS tray icon
3. native panel bridge
4. React content UI
5. `gws` presence check and install flow
6. `gws` command bridge
7. local cache
8. local polling notifications

No backend in v1.

## Implementation Priorities

Implement in this order:

1. tray icon and anchored panel shell
2. account connection flow
3. Gmail quick triage
4. Calendar next-up flow
5. Drive recent and search
6. lightweight notifications

If the anchored panel behavior is not correct yet, do not move on to polishing deeper product features.

## Non-Goals For The Shell

Avoid:
- generic popup windows pretending to be a menu bar app
- detached modal flows for core navigation
- cross-platform abstractions that break Mac feel
- overengineering the shell before Gmail works

## Decision Summary

If you need one sentence:

`GooBar uses Tauri for content UI, but relies on native macOS panel behavior so the app feels anchored to the status bar like a real Mac utility.`
