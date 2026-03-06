# Context Links

- [Plan overview](./plan.md)
- [Mock HTML](../../mock/goobar-mock.html)
- [gws README](https://github.com/googleworkspace/cli)

# Overview

- Priority: P1
- Status: pending
- Brief: Add a real Drive tab with recent files, starred files, search, and open actions, backed by Rust/Tauri commands.

# Key Insights

- The mock's Drive tab is a good fit for v1: recent, starred, search, open.
- `gws drive files list` accepts raw Drive API params, so GooBar can request only the metadata it needs.

# Requirements

- Fetch recent files and starred files for the selected/default account.
- Support search queries without blocking the initial panel open path.
- Open Drive files or the Drive web app in the browser when needed.

# Architecture

- Add a Rust drive domain exposing list/search commands.
- Add TS client helpers and a small Drive hook.
- Render Drive data inside the connected-home shell with compact actions.

# Related Code Files

- Create: `src/domains/drive/drive-api.ts`
- Create: `src/domains/drive/drive-types.ts`
- Create: `src/domains/drive/use-drive-panel.ts`
- Create: `src/domains/drive/components/drive-tab.tsx`
- Modify: `src-tauri/src/lib.rs`
- Create: `src-tauri/src/domains/drive/commands.rs`
- Create: `src-tauri/src/domains/drive/types.rs`
- Create: `src-tauri/src/integrations/gws/drive.rs`

# Implementation Steps

1. Add Rust commands for recent files, starred files, and search.
2. Request only compact metadata fields needed by the UI.
3. Add TS invoke wrappers and query hook.
4. Render file rows with type icon, modified text, and open action.

# Todo List

- [ ] Add Drive Rust models and commands
- [ ] Add TS Drive client and hook
- [ ] Render recent + starred sections
- [ ] Support search and open-in-browser

# Success Criteria

- Drive tab loads real files for the default account.
- Search updates results without breaking panel layout.
- Empty/error states are clear and compact.

# Risk Assessment

- Risk: Search may become too chatty.
- Mitigation: Debounce queries and keep default load lightweight.

# Security Considerations

- Do not log raw Drive payloads.
- Keep cached file metadata minimal.

# Next Steps

- Validate build/test, then sync docs.
