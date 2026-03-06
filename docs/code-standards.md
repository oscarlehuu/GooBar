# Code Standards

## Core Principles

- Follow `YAGNI`, `KISS`, and `DRY`.
- Keep product structure domain-first.
- Prefer small focused modules when a UI or integration file starts getting crowded.
- Ship real integrations and real data paths, not placeholder mocks in production code.

## Frontend

- Use `React + TypeScript + Tailwind + shadcn/ui` patterns already present in `src/`.
- Keep the panel shell native-feeling and anchored; content work must not break shell sizing.
- Use function doc comments for exported components, hooks, and helpers.
- Preserve visible focus states on interactive elements.
- Keep account context visible in signed-in multi-account surfaces.
- Avoid blocking panel mount with network or `gws` work; load signed-in data asynchronously after render.

## Rust / Tauri

- Keep Rust code organized by product domain under `src-tauri/src/domains`.
- Put Google Workspace command details under `src-tauri/src/integrations/gws`.
- Use Tauri commands as the boundary between React and native integration logic.
- Prefer metadata-only payloads for Google data unless richer content is truly required.
- Redact or avoid sensitive identifiers in warnings and logs where practical.
- Add rustdoc comments to exported commands and helpers with important side effects.

## Google Workspace Integration

- `gws` owns credentials and auth lifecycle.
- GooBar may own onboarding preferences, enabled accounts, and cached metadata.
- Prefer the current pinned `gws` auth model (`auth status` in `0.7.0`) over assumptions from older multi-account commands.
- Prefer browser fallbacks for heavy or complex workflows.

## Testing And Verification

- Run `bun x tsc --noEmit` for TypeScript checks.
- Run `bun run test` for frontend regressions.
- Run `bun run build` before closing UI work.
- Run `cargo check` in `src-tauri/` when Rust/Tauri code changes.

## UI Notes

- Match approved mock direction without overbuilding unsupported product areas.
- Keep panel copy concise and action-led.
- Favor compact lists, lightweight badges, and one-click actions suited to the menu bar.
