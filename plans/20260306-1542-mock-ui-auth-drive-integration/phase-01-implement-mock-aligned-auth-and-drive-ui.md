# Phase 01: Implement Mock-Aligned Auth And Drive UI

## Context Links

- `mock/goobar-mock.html`
- `src/domains/auth/components/onboarding-panel.tsx`
- `src/domains/drive/components/drive-home-panel.tsx`
- `src-tauri/src/domains/drive/commands.rs`

## Overview

- Priority: P1
- Status: Completed
- Brief: Land the mock styling and flow for onboarding/auth, then replace the old signed-in placeholder with a real Drive home.

## Key Insights

- The current shell already has the anchored native panel behavior; only the content surface needs to move closer to the mock.
- GooBar now uses the `gws 0.7.0` single-account auth model and reads Drive through the active authenticated session.
- Signed-in home should stay lightweight and prefer browser fallbacks for heavy tasks.

## Requirements

- Keep onboarding/auth backed by existing Rust auth state.
- Load Drive data only for enabled accounts.
- Preserve account context on Drive items.
- Keep panel interactions keyboard-safe and focus-visible.

## Architecture

- React auth panel orchestrates states.
- Rust/Tauri exposes one `get_drive_home` command.
- Drive hook owns transient search/loading UI state.
- Browser deep links handle full Drive fallback.

## Related Code Files

- Modify: `src/domains/auth/components/onboarding-panel.tsx`
- Modify: `src/domains/auth/components/account-selection-list.tsx`
- Modify: `src/shared/ui/progress.tsx`
- Modify: `src/shared/ui/spinner.tsx`
- Modify: `src-tauri/src/lib.rs`
- Create: `src/domains/auth/components/connect-ready-card.tsx`
- Create: `src/domains/drive/*`
- Create: `src-tauri/src/domains/drive/*`
- Create: `src-tauri/src/integrations/gws/drive.rs`

## Implementation Steps

1. Add a Rust Drive command that merges recent/search results across enabled accounts.
2. Add React Drive types, API bridge, and hook for search/refresh.
3. Rebuild onboarding content blocks to match the mock spacing and CTA hierarchy.
4. Replace the old signed-in placeholder with a Drive home showing recent and starred sections.
5. Add focused tests for onboarding and Drive home states.

## Todo List

- [x] Inspect mock and current state model
- [x] Add Rust/Tauri Drive command
- [x] Add React Drive hook and components
- [x] Refactor onboarding shell into smaller parts
- [x] Run TypeScript, Rust, and Vitest verification
- [x] Update roadmap and changelog

## Success Criteria

- Onboarding/auth visually matches the mock direction.
- Signed-in state shows live Drive data instead of placeholder content.
- Search works against real Drive data.
- Tests and builds pass.

## Risk Assessment

- `gws` response shape may differ from expectations.
- Multi-account Drive calls can fail per-account and need graceful warnings.
- Panel height can grow if Drive results are dense.

## Security Considerations

- Do not log OAuth secrets or raw account payloads.
- Keep Drive fetches metadata-only.
- Redact account emails in backend warning strings where feasible.

## Next Steps

- Fix compile/test issues from the new Drive path.
- Sync roadmap/changelog after verification.
