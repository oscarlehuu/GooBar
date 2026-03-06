---
title: "Mock UI Auth And Drive"
description: "Port the mock panel styling into onboarding/auth and add a real gws-backed Drive home."
status: completed
priority: P2
effort: 5h
branch: main
tags: [ui, auth, drive, gws, tauri]
created: 2026-03-06
---

# Plan

## Goal

Port `mock/goobar-mock.html` into the live GooBar panel for onboarding, auth account selection, and a Drive-focused signed-in home backed by real `gws` data.

## Phases

- [x] [Phase 01](./phase-01-port-auth-shell-and-onboarding.md) - Reshape the panel shell and onboarding/auth states to match the mock while preserving current Rust-backed auth flow.
- [x] [Phase 02](./phase-02-add-gws-drive-home.md) - Add a lightweight Drive domain in Rust + React for recent/search data across enabled accounts.
- [x] [Phase 03](./phase-03-verify-and-sync-docs.md) - Verify build/tests and update roadmap/changelog for the new signed-in surface.

## Key Dependencies

- Existing auth bootstrap commands in `src-tauri/src/domains/auth/commands.rs`
- Managed `gws` integration and pinned `0.7.0` command surface
- Native panel shell sizing in `src/app/use-native-panel-shell.ts`

## Done Criteria

- Onboarding/auth visuals follow the mock direction inside the native anchored panel.
- Signed-in state shows real Drive data from enabled accounts only.
- Drive search and open-in-browser actions work without hardcoded data.
- `bun x tsc --noEmit`, `bun run test`, `bun run build`, and `cargo check --manifest-path src-tauri/Cargo.toml` pass.
