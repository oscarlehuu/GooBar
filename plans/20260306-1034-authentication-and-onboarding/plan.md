---
title: Authentication And Onboarding
status: completed
priority: P1
effort: high
branch: main
tags: [goobar, auth, onboarding, tauri, gws]
created: 2026-03-06
---

# Authentication And Onboarding Plan

## Goal

Ship the first production-worthy GooBar flow:
- anchored panel opens from status bar
- user connects Google accounts cleanly
- GooBar knows which connected accounts to use

## Decision

Auth v1 uses `gws` browser OAuth.

GooBar owns the `gws` dependency experience for the user.

Not in v1:
- browser cookie import
- session decryption
- silent account pickup from Chrome or Safari

## Phases

- `completed` [phase-01-define-auth-contract.md](./phase-01-define-auth-contract.md) - auth boundary, scopes, ownership, and `gws` install strategy locked
- `completed` [phase-02-build-gws-auth-bridge.md](./phase-02-build-gws-auth-bridge.md) - `gws` install checks, auth commands, and Rust bridge implemented
- `completed` [phase-03-build-onboarding-and-account-selection.md](./phase-03-build-onboarding-and-account-selection.md) - onboarding UI, account selection, and explicit continue flow implemented
- `completed` [phase-04-secure-account-management-and-recovery.md](./phase-04-secure-account-management-and-recovery.md) - disconnect flow, browser auth launch, and `gws` runtime recovery now work against the shipped desktop bundle
- `completed` [phase-05-validate-auth-flow.md](./phase-05-validate-auth-flow.md) - real OAuth runtime validation completed, including successful browser auth and ready-state verification in the installed app

## Key Dependencies

- [README.md](../../README.md)
- [AGENTS.md](../../AGENTS.md)
- [docs/tech-stack-reference.md](../../docs/tech-stack-reference.md)
- [brainstorm-20260306-goobar-auth-approaches.md](../reports/brainstorm-20260306-goobar-auth-approaches.md)

## Success Criteria

- first-time user can connect at least one Google account
- GooBar can detect and handle missing `gws` without manual terminal setup
- GooBar can list connected accounts from `gws`
- user can enable or disable accounts for GooBar usage
- auth flow feels intentional, safe, and native enough for a menu bar utility
- no browser cookie or session scraping is required

## Risks

- GooBar-owned `gws` installation flow may be brittle if not tested carefully
- scope selection mistakes
- account recovery UX after failed auth

## Notes

If auth is not clean, do not move on to deeper Gmail features.

Current status:
- auth scaffold, app-managed `gws` install path, onboarding panel, account enablement, and macOS bundle output exist
- installed GooBar now completes real browser OAuth successfully with app-managed credentials and reaches the signed-in ready state
- pinned `gws` runtime upgraded to `0.7.0` to align GooBar with the current single-account auth model and working `auth status` flow
