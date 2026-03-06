---
title: "Mock UI Auth And Drive Real Data"
description: "Adopt the mock panel UX for onboarding, auth, and drive while wiring the app to real gws-backed state."
status: completed
priority: P1
effort: 6h
branch: main
tags: [ui, auth, drive, gws, tauri]
created: 2026-03-06
---

# Plan

- Phase 1 [completed]: [Stabilize gws auth and drive integration](./phase-01-stabilize-gws-auth-and-drive-integration.md)
- Phase 2 [completed]: [Implement mock-aligned panel shell and onboarding states](./phase-02-implement-mock-aligned-panel-shell-and-onboarding-states.md)
- Phase 3 [completed]: [Implement drive tab with real data and actions](./phase-03-implement-drive-tab-with-real-data-and-actions.md)
- Phase 4 [completed]: [Validate build tests and docs impact](./phase-04-validate-build-tests-and-docs-impact.md)

# Goal

- Replace the current scaffolded panel UI with the mock-driven layout for flows GooBar already exposes or can expose safely now.
- Keep onboarding and auth backed by real Rust/Tauri state.
- Add a real Drive tab using `gws` data, not mock fixtures.

# Dependencies

- `src/app/app.tsx`
- `src/domains/auth/**/*`
- `src-tauri/src/domains/auth/**/*`
- `src-tauri/src/integrations/gws/**/*`
- `src-tauri/src/lib.rs`

# Key Constraint

- GooBar now runs on pinned `gws 0.7.0`, so auth/account discovery must align with the upstream single-account `auth status` model.

# Done When

- Onboarding/auth states visually match the mock direction without introducing fake data.
- Connected home renders a Drive-focused tab backed by live Tauri data.
- Drive search, recent files, starred files, and open-in-browser actions work against real Google data.
- Build and tests pass.
