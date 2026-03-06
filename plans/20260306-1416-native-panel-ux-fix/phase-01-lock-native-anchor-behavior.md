# Phase 01 - Lock Native Anchor Behavior

## Context Links

- [plan.md](./plan.md)
- [panel.rs](../../src-tauri/src/shell/panel.rs)
- [panel_geometry.rs](../../src-tauri/src/shell/panel_geometry.rs)
- [tray.rs](../../src-tauri/src/shell/tray.rs)
- [docs/tech-stack-reference.md](../../docs/tech-stack-reference.md)

## Overview

- Priority: P0
- Current status: complete
- Brief description: tray release timing, anchor reuse, and macOS logical monitor selection are in place; remaining visual follow-up moved to phase 03 QA

## Key Insights

- GooBar already has the right primitives: `NSPanel`, tray rects, stored anchor target, and `shell-anchor-updated`
- the closeout changed from timing-only to coordinate correctness:
  - `tray.rs` now toggles on left-button release instead of the initial button-down event
  - `panel_geometry.rs` now reuses the stored anchor during resize and resolves tray clicks through macOS global mouse coordinates before choosing a monitor
  - `onboarding-panel.tsx` and `global.css` now carry the refined cue/chrome, while manual visual QA stays in phase 03
- the visual anchor stays in React/CSS; Rust now owns the tray timing and mixed-DPI monitor mapping needed to keep it aligned

## Requirements

- Functional:
  - open from left-click directly under the clicked tray icon
  - use one stable tray toggle event path so open/hide behavior feels deliberate
  - keep cursor fallback for menu actions like `Open GooBar`
  - emit a logical anchor offset after every tray-driven reposition and resize
  - render a top cue that sits flush with the panel surface instead of a line plus detached diamond
  - preserve outside-click dismissal and non-activating panel behavior
- Non-functional:
  - no new dependency
  - tray open path stays lightweight
  - works on multiple monitors and scaled displays

## Architecture

- `tray.rs` owns click timing and entry into tray-based anchoring
- `panel_geometry.rs` owns anchor target memory, monitor selection, clamped panel placement, and anchor offset emission
- `panel.rs` keeps panel lifecycle and focus-loss behavior only
- `onboarding-panel.tsx` and `global.css` own the visual top-edge cue, but not the geometry math

## Related Code Files

- Files to modify:
  - `src-tauri/src/shell/tray.rs`
  - `src-tauri/src/shell/panel_geometry.rs`
  - `src-tauri/src/shell/panel.rs`
  - `src/domains/auth/components/onboarding-panel.tsx`
  - `src/styles/global.css`
- Files to create:
  - none
- Files to delete:
  - none

## Implementation Steps

1. Switch tray toggle handling to a single release event and keep the cursor-based menu fallback unchanged.
2. Keep tray rect placement as the source of truth for initial x/y positioning.
3. Reuse the stored tray anchor when the frontend resizes the panel and ensure the emitted offset matches the final clamped frame.
4. Remove the connector stem and convert the cue into a top-edge notch/arrow treatment that visually merges with the surface.
5. Tune the tray gap, edge inset, and any shell polish needed so the panel sits tightly under the status item without looking jammed into it.

## Todo List

- [x] Audit tray open and hide flows
- [x] Change tray toggle to the intended click timing
- [x] Tighten anchor math in `panel_geometry.rs`
- [x] Reposition after every size sync using the latest anchor target
- [x] Replace the connector-line chrome with an integrated top cue
- [x] Keep cursor fallback for tray menu open
- [x] Verify tray click does not trigger premature hide

## Success Criteria

- panel opens centered below the status item
- top cue feels attached rather than decorative
- anchor offset stays correct after width changes
- panel remains usable on primary and secondary monitors

## Risk Assessment

- physical vs logical coordinate mismatch
- wrong monitor selection when tray icon is near a screen edge
- visual chrome can still look detached if spacing above the surface remains

## Security Considerations

- no sensitive data involved
- keep logs free of account or content data while debugging shell behavior

## Next Steps

- keep final human-visible open/hide checks in phase 03 instead of reopening shell logic here
- only continue into panel sizing follow-up if the detached feel or scrolling remains after QA
