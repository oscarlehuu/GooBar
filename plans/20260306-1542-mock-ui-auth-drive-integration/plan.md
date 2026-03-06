# Mock UI Auth Drive Integration

Status: Completed
Progress: 5/5 phases

## Goal

Port the existing `mock/goobar-mock.html` look and flow into the real app for onboarding, auth account selection, and a Drive-focused signed-in home backed by live `gws` data.

## Phases

1. Completed: Inspect mock, current auth shell, and `gws` Drive command support.
2. Completed: Add Rust/Tauri Drive command layer for enabled-account recent/search results.
3. Completed: Rebuild onboarding and account-selection UI to match the mock shell more closely.
4. Completed: Ship Drive-focused signed-in home with real data, browser fallbacks, and tests.
5. Completed: Run verification, fix regressions, and sync docs.

## Key Files

- `mock/goobar-mock.html`
- `src/domains/auth/components/onboarding-panel.tsx`
- `src/domains/auth/components/account-selection-list.tsx`
- `src/domains/drive/components/drive-home-panel.tsx`
- `src/domains/drive/use-drive-home.ts`
- `src-tauri/src/domains/drive/commands.rs`
- `src-tauri/src/integrations/gws/drive.rs`

## Dependencies

- Existing auth bootstrap and account preferences
- `gws` pinned Drive support in `0.7.0`
- Native panel sizing and anchor behavior already present in the shell
