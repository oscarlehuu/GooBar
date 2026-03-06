# Phase 02 - Build GWS Auth Bridge

## Context Links

- [phase-01-define-auth-contract.md](./phase-01-define-auth-contract.md)
- [docs/tech-stack-reference.md](../../docs/tech-stack-reference.md)

## Overview

- Priority: P0
- Current status: completed
- Brief description: build the bridge from GooBar to `gws` install checks and `gws auth` commands

## Key Insights

- `gws 0.7.0` uses single-account auth status instead of the older multi-account auth commands
- `gws auth status` is now GooBar's source of truth after login
- GooBar should treat `gws` as the credential owner
- GooBar should not require users to install `gws` by hand

## Requirements

- Functional:
  - detect whether `gws` is available
  - install or set up `gws` when it is missing
  - trigger login for one account
  - resolve the authenticated account from `gws auth status`
  - mirror one authenticated account into GooBar's enabled/default selection state
  - handle auth failures and cancellations
- Non-functional:
  - keep bridge thin
  - surface meaningful errors to the UI

## Architecture

- Tauri command invokes native Rust service
- Rust service checks for `gws`, installs it if needed, then spawns `gws` commands
- React receives normalized auth results

## Related Code Files

- Files to modify:
  - `src-tauri/src/lib.rs`
- Files to create:
  - `src-tauri/src/services/gws-auth-service.rs`
  - `src-tauri/src/services/gws-command-runner.rs`
  - `src-tauri/src/services/gws-install-service.rs`
  - `src/lib/auth/gws-auth-api.ts`
- Files to delete:
  - none

## Implementation Steps

1. Add `gws` presence detection.
2. Add install or setup flow for missing `gws`.
3. Add a thin command runner for `gws`.
4. Implement login command wrapper.
5. Implement auth-status wrapper.
6. Normalize stdout, stderr, and exit-code handling.
7. Add auth-state polling or refresh after successful login.

## Todo List

- [x] Add `gws` detection
- [x] Add `gws` install flow
- [x] Add process runner
- [x] Add `loginAccount` action
- [x] Add account discovery action
- [x] Add structured error mapping

## Success Criteria

- GooBar can handle missing `gws` without asking the user to open a terminal
- GooBar can start `gws` auth login
- GooBar can refresh the authenticated account after login through `gws auth status`
- auth failures are visible and debuggable

## Risk Assessment

- OS path, permission, or install issues around `gws`
- command output assumptions drifting from real CLI behavior

## Security Considerations

- never log secrets
- do not persist raw credentials in GooBar
- sanitize error output shown to users

## Next Steps

- build onboarding UI around the bridge
