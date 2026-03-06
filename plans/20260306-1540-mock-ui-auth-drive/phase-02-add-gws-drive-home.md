# Context Links

- gws bridge: [src-tauri/src/integrations/gws/command_runner.rs](/Users/oscar/Desktop/Projects/OscarProjects/GooBar/src-tauri/src/integrations/gws/command_runner.rs)
- Auth integration: [src-tauri/src/integrations/gws/auth.rs](/Users/oscar/Desktop/Projects/OscarProjects/GooBar/src-tauri/src/integrations/gws/auth.rs)
- Drive UI: [src/domains/drive/components/drive-home-panel.tsx](/Users/oscar/Desktop/Projects/OscarProjects/GooBar/src/domains/drive/components/drive-home-panel.tsx)

# Overview

- Priority: P2
- Status: completed
- Goal: replace the signed-in placeholder with a real Drive home using enabled accounts and `gws`.

# Key Insights

- GooBar now uses `gws 0.7.0` and resolves the currently authenticated account through `auth status` before Drive reads.
- A single recent/search feed was enough to power both Recent and Starred sections without overfetching.
- Drive should load after panel mount, not during panel open.

# Requirements

- Use enabled accounts only.
- Keep account context visible in the Drive UI.
- Support recent files, lightweight search, and open-in-browser actions.
- Keep Drive reads aligned with GooBar's current authenticated `gws` session.

# Architecture

- Add Rust `domains/drive` command layer returning a small JSON payload.
- Add `integrations/gws/drive.rs` to call the current `gws` Drive command surface.
- Add React `domains/drive` hook + components for signed-in Drive home.
- Load Drive data asynchronously after the connected-home state renders.

# Related Code Files

- Added: `src-tauri/src/domains/drive/commands.rs`
- Added: `src-tauri/src/domains/drive/types.rs`
- Added: `src-tauri/src/integrations/gws/drive.rs`
- Modified: `src-tauri/src/lib.rs`
- Modified: `src-tauri/src/integrations/gws/types.rs`
- Added: `src/domains/drive/drive-types.ts`
- Added: `src/domains/drive/gws-drive-api.ts`
- Added: `src/domains/drive/use-drive-home.ts`
- Added: `src/domains/drive/components/drive-home-panel.tsx`
- Added: `src/domains/drive/components/drive-file-list.tsx`

# Implementation Steps

1. Add a Tauri command that resolves enabled accounts and fetches Drive files for the authenticated `gws` session.
2. Map `gws` payloads into a compact UI model.
3. Build a React hook for loading, searching, and refreshing Drive home data.
4. Render the Drive-focused signed-in surface inside the onboarding panel.

# Todo List

- [x] Add Rust Drive domain and command
- [x] Add `gws` Drive integration
- [x] Add React Drive types/api/hook
- [x] Replace connected-home placeholder with Drive home
- [x] Add one UI test for Drive home

# Success Criteria

- Signed-in state shows real Drive files from `gws`.
- Search refreshes the same panel without remounting.
- Account context stays visible per file row and status pills.

# Risk Assessment

- Risk: upstream `gws` auth changes can alter how GooBar resolves account context.
- Mitigation: keep Drive reads thin and derived from GooBar's authenticated session state.

# Security Considerations

- Use metadata only; no file content is cached or persisted.
- Do not log raw Drive payloads or tokens.

# Next Steps

- Verify the full build and sync product docs.
