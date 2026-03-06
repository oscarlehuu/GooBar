# Phase 05 - Validate Auth Flow

## Context Links

- [phase-04-secure-account-management-and-recovery.md](./phase-04-secure-account-management-and-recovery.md)
- [README.md](../../README.md)

## Overview

- Priority: P1
- Current status: completed
- Brief description: verify auth-first onboarding before moving into Gmail feature work

## Key Insights

- auth is foundation work
- if onboarding feels weak, Gmail features will not rescue trust

## Requirements

- Functional:
  - verify first-run auth
  - verify authenticated account detection through `gws auth status`
  - verify reconnect flow after reinstall or binary upgrade
  - verify failure and recovery states
- Non-functional:
  - compile cleanly
  - UX copy is clear

## Architecture

- validation should cover Tauri shell, native panel flow, and `gws` bridge interaction

## Related Code Files

- Files to modify:
  - `README.md`
  - `docs/tech-stack-reference.md`
- Files to create:
  - `src/lib/auth/__tests__/gws-auth-api.test.ts`
  - `src/features/onboarding/__tests__/onboarding-panel.test.tsx`
- Files to delete:
  - none

## Implementation Steps

1. Validate connect-first-account path.
2. Validate authenticated-account refresh path.
3. Validate broken-auth recovery path.
4. Review docs and onboarding copy.

## Todo List

- [x] Verify first-run happy path
- [x] Verify authenticated-account refresh path
- [x] Verify recovery path
- [x] Sync docs after implementation

## Success Criteria

- auth-first phase is stable enough to unlock Gmail work
- docs match actual implementation
- no auth ambiguity remains

## Risk Assessment

- auth edge cases can hide until real-user testing
- copy may need refinement after first interactive runs

## Security Considerations

- never weaken auth safety just to reduce clicks
- do not ship cookie or session scraping under pressure

## Next Steps

- start Gmail quick triage implementation
