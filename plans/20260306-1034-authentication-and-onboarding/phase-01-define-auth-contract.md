# Phase 01 - Define Auth Contract

## Context Links

- [README.md](../../README.md)
- [AGENTS.md](../../AGENTS.md)
- [docs/tech-stack-reference.md](../../docs/tech-stack-reference.md)
- [brainstorm-20260306-goobar-auth-approaches.md](../reports/brainstorm-20260306-goobar-auth-approaches.md)

## Overview

- Priority: P0
- Current status: completed
- Brief description: lock the auth model, account model, and v1 scope boundary before coding

## Key Insights

- `gws` is the auth runtime, but GooBar must stay resilient to upstream auth-model changes
- cookie or session scraping creates the wrong security and maintenance baseline
- GooBar needs explicit account enablement even after `gws` auth succeeds
- GooBar should own the `gws` setup experience instead of pushing CLI installation to the user

## Requirements

- Functional:
  - define v1 auth path
  - define account states: connected, enabled, disabled, default
  - define minimal Google scopes for Gmail, Calendar, Drive
  - define how GooBar detects and installs `gws` when it is missing
- Non-functional:
  - keep auth explainable
  - minimize surprise or hidden credential behavior

## Architecture

- GooBar owns UI state for onboarding and account enablement
- `gws` owns Google OAuth and credential storage
- GooBar reads connected-account metadata from `gws`
- GooBar owns `gws` presence checks and install orchestration

## Related Code Files

- Files to modify:
  - `README.md`
  - `AGENTS.md`
  - `docs/tech-stack-reference.md`
- Files to create:
  - `src-tauri/src/services/gws-auth-service.rs`
  - `src/lib/auth/connected-account-model.ts`
  - `src/lib/auth/auth-scope-config.ts`
- Files to delete:
  - none

## Implementation Steps

1. Define account state model and naming.
2. Define minimum v1 scopes for Gmail, Calendar, and Drive.
3. Define GooBar-owned settings vs `gws`-owned credentials.
4. Define sign-in, sign-out, and re-auth behavior.
5. Define `gws` detection and install behavior.

## Todo List

- [x] Write auth model note
- [x] Lock v1 scope list
- [x] Lock button labels and onboarding language
- [x] Confirm `gws` command contract to rely on
- [x] Lock missing-`gws` recovery flow

## Success Criteria

- auth model is explicit
- no hidden browser-secret behavior remains in scope
- future implementation can proceed without auth ambiguity

## Risk Assessment

- wrong scope set leads to consent friction
- blurred ownership between GooBar and `gws` creates bugs later
- weak `gws` install strategy creates onboarding failures

## Security Considerations

- never read browser secrets as the default auth path
- minimize requested OAuth scopes
- keep GooBar out of raw credential handling where possible

## Next Steps

- build `gws` auth bridge
- wire minimal onboarding shell
