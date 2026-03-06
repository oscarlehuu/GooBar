# Context Links

- [README](/Users/oscar/Desktop/Projects/OscarProjects/GooBar/README.md)
- [onboarding-panel.tsx](/Users/oscar/Desktop/Projects/OscarProjects/GooBar/src/domains/auth/components/onboarding-panel.tsx)
- [use-auth-onboarding.ts](/Users/oscar/Desktop/Projects/OscarProjects/GooBar/src/domains/auth/use-auth-onboarding.ts)
- [command_runner.rs](/Users/oscar/Desktop/Projects/OscarProjects/GooBar/src-tauri/src/integrations/gws/command_runner.rs)

# Overview

- Priority: P1
- Status: completed
- Fix the onboarding copy and CTA hierarchy so GooBar feels like Google sign-in first, not OAuth import first.

# Key Insights

- Product docs already define `Connect Google account` as the expected first action.
- Importing OAuth JSON is a fallback for builds without bundled client config.
- Current risk is UX framing, not a missing auth capability.

# Requirements

- Functional: primary CTA remains `Connect Google account`.
- Functional: missing OAuth config shows helper copy and is handled inside the main connect flow.
- Non-functional: no auth architecture change; keep `gws` browser login path.

# Architecture

- React panel owns CTA order and copy.
- Auth hook can continue the existing import-then-login flow.
- Rust hint text should support the new framing.

# Related Code Files

- Modify: `src/domains/auth/components/onboarding-panel.tsx`
- Modify: `src/domains/auth/use-auth-onboarding.ts`
- Modify: `src-tauri/src/integrations/gws/command_runner.rs`
- Modify: `src/domains/auth/components/onboarding-panel.test.tsx`

# Implementation Steps

1. Keep the connect button visible in `ready-to-connect`.
2. Move OAuth setup copy below the primary CTA.
3. Keep connect flow able to request the JSON and continue to browser auth.
4. Add a focused test for the CTA hierarchy.
5. Run tests and build.

# Todo List

- [x] Adjust onboarding CTA order and wording
- [x] Handle OAuth setup inside the main connect flow
- [x] Verify import-then-connect path still works
- [x] Add regression test
- [x] Run `bun run test`
- [x] Run `bun run build`

# Success Criteria

- Connect CTA is visually and semantically primary.
- OAuth setup is clearly framed as a one-time prerequisite, not the main action.
- No compile or test regressions.

# Risk Assessment

- Risk: helper copy may still dominate the card.
- Mitigation: keep helper block secondary and beneath the main CTA.
- Risk: file-picker and error-recovery paths are only lightly covered.
- Mitigation: follow up with integration coverage around the connect-first file import path.

# Security Considerations

- Do not log OAuth JSON contents.
- Keep OAuth client storage and `gws` credential ownership unchanged.

# Next Steps

- Add integration coverage for the file-picker and error recovery branches when the Tauri test path is ready.
