# Context Links

- [Plan overview](./plan.md)
- [Mock HTML](../../mock/goobar-mock.html)
- [Auth commands](../../src-tauri/src/domains/auth/commands.rs)
- [gws installer](../../src-tauri/src/integrations/gws/install.rs)

# Overview

- Priority: P1
- Status: completed
- Brief: stabilize GooBar against the current `gws` auth/runtime model so browser OAuth and Drive reads work in the installed app.

# Key Insights

- `gws 0.7.0` restores the Drive command surface needed by GooBar on macOS.
- `gws 0.7.0` removes `auth list` and `auth default`, so GooBar must use `auth status` for account discovery.
- GooBar now reaches a working ready state with the current single-account upstream auth model.

# Requirements

- Keep browser OAuth flow app-managed.
- Preserve connected account list, enabled accounts, and default account selection in GooBar.
- Avoid storing Google secrets in logs or exposing credentials in UI.

# Architecture

- Use `gws 0.7.0` browser auth plus `auth status` as GooBar's upstream auth source.
- Keep enabled/default/onboarding flags in GooBar preferences.
- Keep the GooBar auth layer tolerant of future upstream auth-model shifts.

# Related Code Files

- Modify: `src-tauri/src/domains/auth/commands.rs`
- Modify: `src-tauri/src/domains/auth/preferences.rs`
- Modify: `src-tauri/src/domains/auth/types.rs`
- Modify: `src-tauri/src/integrations/gws/auth.rs`
- Modify: `src-tauri/src/integrations/gws/command_runner.rs`
- Modify: `src-tauri/src/integrations/gws/install.rs`
- Create: `src-tauri/src/domains/drive/*`
- Create: `src-tauri/src/integrations/gws/drive.rs`

# Implementation Steps

1. Update the pinned `gws` release metadata to `0.7.0`.
2. Refactor auth integration off removed `gws auth list/default` commands.
3. Read the signed-in user from `gws auth status` after browser login.
4. Rework connect, refresh, default, and disconnect commands around the new upstream single-account state.

# Todo List

- [x] Update pinned `gws` release metadata to `0.7.0`
- [x] Refactor auth commands off `gws auth list/default`
- [x] Keep onboarding compatibility with existing TS types
- [x] Validate successful browser auth against installed GooBar.app

# Success Criteria

- Browser auth succeeds from the installed app.
- Default/enabled state persists across reloads for the authenticated account.
- No auth command depends on removed `gws` subcommands.

# Risk Assessment

- Risk: upstream `gws` auth model may change again before v1.
- Mitigation: keep GooBar's integration thin and prefer `auth status`-based checks plus local onboarding preferences.

# Security Considerations

- Never log refresh tokens or exported credentials.
- Keep account metadata minimal.

# Next Steps

- Feed stable auth state into the panel UI and drive queries.
