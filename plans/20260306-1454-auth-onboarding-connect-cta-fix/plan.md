---
title: "Auth Onboarding Connect CTA Fix"
description: "Keep Connect Google account as the primary onboarding action and preserve direct browser OAuth from that CTA."
status: completed
priority: P1
effort: 1h
branch: main
tags: [auth, onboarding, ux, gws]
created: 2026-03-06
---

# Plan

- Phase 1 [completed]: [Fix auth connect CTA hierarchy](./phase-01-fix-auth-connect-cta.md)

# Goal

- Keep `Connect Google account` as the primary CTA in first-run onboarding.
- Preserve the app-managed `gws` browser auth path from that CTA.
- Keep onboarding copy aligned with direct browser sign-in instead of local file-picking setup.

# Dependencies

- `src/domains/auth/components/onboarding-panel.tsx`
- `src/domains/auth/use-auth-onboarding.ts`
- `src-tauri/src/integrations/gws/command_runner.rs`

# Done When

- Ready-to-connect UI always shows the connect CTA first.
- Browser OAuth remains the user-visible first step.
- Missing OAuth config no longer reads like the main product action.
- Tests/build pass.
