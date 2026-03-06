# Phase 02 - Make Onboarding Content Drive Panel Size

## Context Links

- [plan.md](./plan.md)
- [app.tsx](../../src/app/app.tsx)
- [use-native-panel-shell.ts](../../src/app/use-native-panel-shell.ts)
- [onboarding-panel.tsx](../../src/domains/auth/components/onboarding-panel.tsx)
- [account-selection-list.tsx](../../src/domains/auth/components/account-selection-list.tsx)
- [global.css](../../src/styles/global.css)

## Overview

- Priority: P1
- Current status: in-progress
- Brief description: React-side sizing refinement landed; remaining work is overflow closeout and final fit confirmation

## Key Insights

- `use-native-panel-shell.ts` already has the correct control point: `ResizeObserver` plus `sync_panel_frame`
- `global.css` already uses transparent `html/body/#root`, so most of the remaining work is content compaction and width discipline
- the highest-risk state is the account list, not the simple loading or connect cards
- this is no longer the first move; detached-feel feedback points to anchor chrome and tray geometry first
- the current refinement pass already tightened measured size updates, compacted the account list, and refreshed shell tokens/chrome

## Requirements

- Functional:
  - panel width follows content within min and max shell bounds
  - panel height follows content within min and max shell bounds
  - no visible scrollbar in current onboarding states
  - arrow position stays attached to the top shell even as width changes
- Non-functional:
  - avoid resize loops and flicker
  - do not block panel open on layout work
  - keep current onboarding copy and actions intact unless compaction is required

## Architecture

- React owns measured content size and arrow rendering
- Rust owns final shell clamps and outer frame repositioning
- onboarding layout should shrink-wrap to its content instead of filling a viewport

## Related Code Files

- Files to modify:
  - `src/app/app.tsx`
  - `src/app/use-native-panel-shell.ts`
  - `src/domains/auth/components/onboarding-panel.tsx`
  - `src/domains/auth/components/account-selection-list.tsx`
  - `src/styles/global.css`
- Files to create:
  - none
- Files to delete:
  - none

## Implementation Steps

1. Re-check measured width and height after phase 01 removes the connector-line chrome.
2. Keep the panel root as an inline shrink-wrapped surface.
3. Measure the outer onboarding shell, not an inner card, before calling `sync_panel_frame`.
4. Remove any remaining overflow behavior that can produce a browser-style scroll area.
5. Compact the account-selection layout so the largest current state still fits inside the shell max height.

## Todo List

- [ ] Confirm the measured element is the outer shell wrapper
- [x] Clamp resize updates to real width and height changes only
- [ ] Remove any remaining overflow classes that can trigger scrolling
- [x] Compact account rows and spacing where needed
- [x] Keep arrow rendering aligned with the shell top edge after width changes

## Success Criteria

- simple onboarding states open without excess empty space
- account selection does not introduce scrollbars in expected account counts
- width feels intentional and content-sized

## Risk Assessment

- repeated resize calls can cause visible panel jitter
- long email addresses can force an awkward width if truncation is not preserved
- many connected accounts may still exceed the max shell height

## Security Considerations

- preserve current auth warnings and explicit user actions
- avoid exposing full account details in dev logs while tuning layout

## Next Steps

- verify current onboarding states still fit without hidden overflow doing the work
- package the final shell defaults after QA closes the remaining sizing questions
