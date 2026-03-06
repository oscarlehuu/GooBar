# Context Links

- [Plan overview](./plan.md)
- [Mock HTML](../../mock/goobar-mock.html)
- [Current panel](../../src/domains/auth/components/onboarding-panel.tsx)

# Overview

- Priority: P1
- Status: pending
- Brief: Rebuild the current panel surface to follow the mock's hierarchy and connected-home shell while staying within GooBar's real state machine.

# Key Insights

- The mock already matches GooBar's current auth state names closely.
- The current panel file is large and should be split while implementing the new home shell.

# Requirements

- Keep loading, install, ready, waiting, account selection, error, and connected-home states.
- Preserve native anchored panel sizing behavior.
- Only expose tabs/actions that are real today.

# Architecture

- Split onboarding/home UI into smaller React components under domain-first folders.
- Keep `useAuthOnboarding` as the state owner.
- Add a lightweight connected-home state that can host tabs, badges, and quick actions.

# Related Code Files

- Modify: `src/app/app.tsx`
- Modify: `src/domains/auth/components/onboarding-panel.tsx`
- Modify: `src/domains/auth/components/account-selection-list.tsx`
- Create: `src/domains/auth/components/panel-header.tsx`
- Create: `src/domains/auth/components/panel-home-shell.tsx`
- Create: `src/domains/auth/components/panel-state-card.tsx`
- Modify: `src/styles/global.css`

# Implementation Steps

1. Extract shared panel primitives from the existing onboarding panel.
2. Rebuild the header, status badge, and state cards to match the mock.
3. Introduce a connected-home shell that defaults to the Drive tab.
4. Keep Gmail/Calendar tabs non-interactive or hidden unless backed by real data.

# Todo List

- [ ] Split panel into smaller components
- [ ] Align visual hierarchy with mock
- [ ] Keep account selection UX intact
- [ ] Mount connected-home shell when onboarding is complete

# Success Criteria

- The panel looks materially like the mock for supported states.
- The anchored notch, height clamping, and transitions still work.

# Risk Assessment

- Risk: UI refactor can break native panel sizing.
- Mitigation: Preserve `data-native-panel-surface` and existing shell hook.

# Security Considerations

- Avoid showing overly detailed account identifiers outside account rows.

# Next Steps

- Bind the Drive tab to real data commands and actions.
