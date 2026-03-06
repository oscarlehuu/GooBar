---
title: "Native Panel UX Fix"
description: "Finish the smallest native-panel UX fix by tightening tray anchoring and removing the detached popup chrome."
status: in-progress
priority: P1
effort: 4h
branch: main
tags: [goobar, macos, shell, tauri, onboarding, ux]
created: 2026-03-06
---

# Native Panel UX Fix Plan

## Goal

Ship the smallest safe UX fix that makes GooBar feel like a real macOS status bar utility:
- open directly under the tray icon
- make the top edge feel visually attached instead of line-connected
- keep the existing content-driven sizing path only as far as needed to avoid obvious empty space or scrollbars

## Decision

Keep the current `Tauri 2 + tauri_nspanel + React` shell.

Do not introduce a new windowing model, a Swift rewrite, or a generic resizable window.

Sync status: `14 / 17` checklist items complete. Tray click timing, macOS logical monitor mapping, refreshed local install QA, and docs sync landed; only final human-facing multi-monitor QA remains.

## Current Read

- native shell already converts the main window into an `NSPanel`
- tray clicks now route through a single release-event path and Rust still emits `shell-anchor-updated`
- content sizing already exists through `use-native-panel-shell.ts`
- current drift is mostly QA and consistency:
  - `panel_geometry.rs` now resolves tray anchors from macOS global mouse coordinates so mixed-DPI monitor selection stays stable
  - anchor reuse and resize-driven repositioning are in place for both tray opens and later panel resizes
  - the React shell refinement landed in `onboarding-panel.tsx`, `account-selection-list.tsx`, `use-native-panel-shell.ts`, and `global.css`
  - overflow/manual fit still needs QA so sizing is driven by content rather than hidden scroll

Shortest path now: finish human-visible QA on the refreshed installed app without broadening scope.

## Phases

- `complete` [phase-01-lock-native-anchor-behavior.md](./phase-01-lock-native-anchor-behavior.md) - tray release timing and macOS logical monitor mapping are in place
- `in-progress` [phase-02-make-onboarding-content-drive-panel-size.md](./phase-02-make-onboarding-content-drive-panel-size.md) - measurement tightening and account-list compaction landed; final overflow closeout remains
- `in-progress` [phase-03-verify-multi-state-and-multi-monitor-behavior.md](./phase-03-verify-multi-state-and-multi-monitor-behavior.md) - native build/install refresh landed; final human-visible multi-monitor validation remains

## Key Dependencies

- [README.md](../../README.md)
- [AGENTS.md](../../AGENTS.md)
- [docs/tech-stack-reference.md](../../docs/tech-stack-reference.md)
- [docs/release-and-update-strategy.md](../../docs/release-and-update-strategy.md)
- [panel.rs](../../src-tauri/src/shell/panel.rs)
- [panel_geometry.rs](../../src-tauri/src/shell/panel_geometry.rs)
- [tray.rs](../../src-tauri/src/shell/tray.rs)
- [use-native-panel-shell.ts](../../src/app/use-native-panel-shell.ts)
- [onboarding-panel.tsx](../../src/domains/auth/components/onboarding-panel.tsx)
- [global.css](../../src/styles/global.css)

## Success Criteria

- left-click opens GooBar centered under the clicked status item
- panel cue stays visually aligned with the tray icon after resize and on multi-monitor setups
- top edge reads as one attached surface, not a detached card with a connector line
- onboarding states fit without browser-style scrollbars in the current auth flow
- shell still dismisses on outside click and keeps fast open time

## Risks

- anchor math can drift on scaled or secondary monitors
- frontend chrome changes can fix the detached feel on one state while regressing another
- account-heavy onboarding states can still exceed the shell max height if compaction is not deliberate

## Notes

Prefer CSS/UI compaction over introducing nested scrolling.

If a state cannot fit inside the shell max height, reduce copy density and row spacing before adding any scrollbar.
