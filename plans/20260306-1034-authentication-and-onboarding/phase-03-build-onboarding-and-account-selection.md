# Phase 03 - Build Onboarding And Account Selection

## Context Links

- [phase-02-build-gws-auth-bridge.md](./phase-02-build-gws-auth-bridge.md)
- [brainstorm-20260306-goobar-auth-approaches.md](../reports/brainstorm-20260306-goobar-auth-approaches.md)

## Overview

- Priority: P0
- Current status: completed
- Brief description: create first-run auth UX and multi-account selection inside GooBar

## Key Insights

- the right CTA is `Connect Google account`, not `Sign in with Gmail`
- GooBar should separate connected accounts from active accounts
- multi-account selection belongs inside GooBar, not in browser auth screens
- missing `gws` should be handled inside the onboarding flow, not by sending the user to a terminal

## Requirements

- Functional:
  - show first-run onboarding
  - handle missing `gws` in-product
  - connect first Google account
  - show connected accounts
  - allow enable or disable per account
  - allow connect another account
- Non-functional:
  - flow must stay compact inside a menu bar context
  - copy must be trustworthy and clear

## Architecture

- React onboarding view
- local GooBar account preference store
- shell remains anchored to status bar throughout the flow

## Related Code Files

- Files to modify:
  - `src/App.tsx`
- Files to create:
  - `src/features/onboarding/onboarding-panel.tsx`
  - `src/features/onboarding/connect-google-account-button.tsx`
  - `src/features/accounts/account-selection-list.tsx`
  - `src/lib/auth/account-preferences-store.ts`
- Files to delete:
  - none

## Implementation Steps

1. Build first-run empty state.
2. Add missing-`gws` install state.
3. Add primary CTA for account connection.
4. Refresh connected accounts after login.
5. Add per-account enable toggles.
6. Route success state into Gmail-first home view.

## Todo List

- [x] Design first-run state
- [x] Add missing-`gws` install UX state
- [x] Add connect account CTA
- [x] Add connected accounts list
- [x] Add enable or disable logic
- [x] Add success transition

## Success Criteria

- first-run user can connect one account
- user can add another account
- user can choose which connected accounts GooBar should use

## Risk Assessment

- onboarding too verbose for a small panel
- account selection state confusing if naming is weak

## Security Considerations

- be explicit before opening browser OAuth
- never imply GooBar is silently reading browser sessions
- make account removal and disable behavior clear

## Next Steps

- add sign-out and recovery flows
