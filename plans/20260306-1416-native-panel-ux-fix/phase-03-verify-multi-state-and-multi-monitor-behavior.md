# Phase 03 - Verify Multi-State And Multi-Monitor Behavior

## Context Links

- [plan.md](./plan.md)
- [phase-01-lock-native-anchor-behavior.md](./phase-01-lock-native-anchor-behavior.md)
- [phase-02-make-onboarding-content-drive-panel-size.md](./phase-02-make-onboarding-content-drive-panel-size.md)

## Overview

- Priority: P1
- Current status: in-progress
- Brief description: local build/tests/docs sync and installed-app refresh landed; remaining work is final human-visible multi-monitor validation

## Key Insights

- this change is mostly shell behavior, so compile checks alone are not enough
- the failure modes are visual: wrong monitor, wrong arrow offset, clipped content, or scrollbars returning
- current automated verification already passed: `bun x tsc --noEmit`, `bun run test`, `bun run build`, and `cargo check --manifest-path src-tauri/Cargo.toml`
- GooBar's installed `/Applications` executable has already been replaced with the fresh local build used for QA

## Requirements

- Functional:
  - build and test still pass
  - manual QA covers all onboarding states and tray open paths
  - app bundle used for QA matches the latest local build
- Non-functional:
  - verification stays repeatable and short
  - regressions are documented clearly for follow-up

## Architecture

- automated verification catches type and Rust integration breakage
- manual QA validates native-feeling shell behavior that unit tests do not cover well

## Related Code Files

- Files to modify:
  - `docs/project-changelog.md`
  - `docs/development-roadmap.md`
- Files to create:
  - none
- Files to delete:
  - none

## Implementation Steps

1. Run `cargo check`, `cargo test`, `bun run build`, and `bun run test`.
2. Replace the installed GooBar app binary or bundle with the newest build used for QA.
3. Manually verify left-click open, outside-click dismiss, arrow alignment, and no-scroll onboarding states.
4. Repeat QA on a secondary monitor if available.
5. Record the UX fix in roadmap and changelog if the implementation lands.

## Todo List

- [x] Run Rust checks
- [x] Run frontend build and tests
- [x] Install fresh app build for QA
- [ ] Validate tray anchor on at least one non-primary monitor with final human-visible QA
- [x] Update docs if implementation ships

## Success Criteria

- no compile or test regression
- no scrollbar in current onboarding flow
- anchor remains visually correct after repeated opens and state changes

## Risk Assessment

- visual QA can miss edge cases without multi-monitor coverage
- app bundle copy step can accidentally test an older binary if skipped

## Security Considerations

- do not reset user auth state unless explicitly needed for verification
- keep release/update config untouched unless the UX fix requires it

## Next Steps

- run the refreshed installed app through one last visible tray/open-state pass on primary and secondary displays
- return to Gmail-first feature work only after the panel shell feels native enough
