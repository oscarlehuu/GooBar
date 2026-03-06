# Context Links

- Mock: [mock/goobar-mock.html](/Users/oscar/Desktop/Projects/OscarProjects/GooBar/mock/goobar-mock.html)
- Frontend entry: [src/app/app.tsx](/Users/oscar/Desktop/Projects/OscarProjects/GooBar/src/app/app.tsx)
- Auth flow hook: [src/domains/auth/use-auth-onboarding.ts](/Users/oscar/Desktop/Projects/OscarProjects/GooBar/src/domains/auth/use-auth-onboarding.ts)

# Overview

- Priority: P2
- Status: completed
- Goal: move current auth-first UI closer to the mock without changing auth ownership or shell behavior.

# Key Insights

- Existing onboarding state machine already matches the mock's auth flow closely.
- The large auth panel file needed modularization before adding Drive home UI.
- Shell chrome and panel anchor were already aligned with repo UX rules, so only content needed reshaping.

# Requirements

- Keep native panel sizing/anchor behavior unchanged.
- Preserve browser OAuth and app-managed `gws` install flow.
- Keep account selection interactive with real Rust-backed state.

# Architecture

- Extract reusable panel shell from `OnboardingPanel`.
- Extract compact state card for onboarding/install/error views.
- Keep `useAuthOnboarding` as the owner of auth-first state.

# Related Code Files

- Modified: `src/domains/auth/components/onboarding-panel.tsx`
- Modified: `src/domains/auth/components/account-selection-list.tsx`
- Added: `src/domains/auth/components/panel-shell.tsx`
- Added: `src/domains/auth/components/panel-state-card.tsx`

# Implementation Steps

1. Pull panel header/footer into a reusable shell wrapper.
2. Convert onboarding/install/error blocks to the shared state card surface.
3. Retune account selection spacing and borders to match the mock.
4. Keep auth CTA logic unchanged: connect stays primary, OAuth import stays prerequisite-only.

# Todo List

- [x] Extract panel shell
- [x] Extract panel state card
- [x] Recompose onboarding states
- [x] Retune account selection styling

# Success Criteria

- Auth states still map to existing Rust commands.
- Panel visuals match the mock direction more closely.
- `OnboardingPanel` stays under the repo's file-size guidance.

# Risk Assessment

- Risk: visual refactor breaks panel sizing.
- Mitigation: keep `useNativePanelShell` contract untouched.

# Security Considerations

- Do not expose OAuth secrets in UI.
- Keep sign-in browser-driven and explicit.

# Next Steps

- Feed signed-in state into a real Drive home instead of a placeholder success card.
