# Phase 04 - Secure Account Management And Recovery

## Context Links

- [phase-03-build-onboarding-and-account-selection.md](./phase-03-build-onboarding-and-account-selection.md)

## Overview

- Priority: P1
- Current status: completed
- Brief description: make auth survivable after user mistakes, auth failure, or account removal

## Key Insights

- auth UX is not done at first success
- GooBar must distinguish disabled account, disconnected account, and broken credentials

## Requirements

- Functional:
  - disable account inside GooBar
  - disconnect account from GooBar
  - re-auth account
  - recover from missing `gws` or expired auth
- Non-functional:
  - failure states should not feel sketchy or silent

## Architecture

- GooBar preference store tracks enabled accounts
- `gws` remains the source of auth truth
- GooBar maps broken command or auth results into recoverable UI states

## Related Code Files

- Files to modify:
  - `src/features/accounts/account-selection-list.tsx`
- Files to create:
  - `src/features/accounts/account-recovery-card.tsx`
  - `src/lib/auth/account-health.ts`
- Files to delete:
  - none

## Implementation Steps

1. Define account health states.
2. Add re-auth action.
3. Add remove or disconnect flow.
4. Add missing-`gws` recovery message.

## Todo List

- [ ] Add account health model
- [ ] Add re-auth UX
- [x] Add disconnect UX
- [x] Add missing dependency UX
- [x] Add browser-auth launch recovery for the installed app path
- [x] Align GooBar with `gws` 0.7.0 single-account auth status recovery

## Success Criteria

- broken auth states are visible
- user can recover without guessing
- GooBar state stays coherent after account changes

## Risk Assessment

- partial account state can create confusing UI
- error mapping may be noisy early

## Security Considerations

- avoid exposing credential file details
- keep account recovery explicit and reversible

## Next Steps

- validate the full auth flow end to end
