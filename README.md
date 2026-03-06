# GooBar

GooBar is a macOS menu bar app for fast multi-account Google Workspace access.

The product goal is simple:
- bring the most useful Gmail, Calendar, and Drive actions into the menu bar
- reduce tab switching
- keep the app lightweight
- preserve a native-feeling anchored panel experience

## Current Direction

GooBar is intentionally:
- `macOS-first`
- `menu bar-first`
- `Tauri for content UI`
- `React + Vite + Tailwind + shadcn/ui + Radix + Framer Motion` for frontend
- `native macOS panel behavior for shell`
- `gws` first for Google Workspace integration
- `bun` as the default JS package manager and script runner

This is not:
- a full Gmail replacement
- a full Drive manager
- a Docs or Sheets editor
- a generic popup app detached from the status bar

## Source Of Truth

Read these first:
- [AGENTS.md](./AGENTS.md)
- [docs/tech-stack-reference.md](./docs/tech-stack-reference.md)
- [docs/release-and-update-strategy.md](./docs/release-and-update-strategy.md)

## Repo Model

GooBar uses two repositories:

1. private source repo
2. public distribution repo

The public repo is not the source code repo.

It exists for:
- `CHANGELOG.md`
- issues and user feedback
- release notes
- downloadable app releases
- updater metadata
- later landing-page or public download surface if needed

## Default Tooling

Use:
- `bun install`
- `bun run test`
- `bun run build`
- `bun run dev`
- `bun run tauri dev`

Do not default to:
- `pnpm`
- `npm`
- `yarn`

Only fall back if a specific package or tool has a real compatibility issue.

## Current Product Priority

1. anchored menu bar shell
2. auth and onboarding
3. Gmail quick triage
4. Calendar next-up
5. Drive recent and search
6. lightweight notifications

## Auth Direction

Auth should start with `gws` browser-based OAuth.

Do not use browser cookie or session scraping as the primary auth path.

GooBar should not require the user to install `gws` manually.

Expected behavior:
- user clicks `Connect Google account`
- GooBar checks whether `gws` is available
- if missing, GooBar installs or sets it up for the user
- if the GooBar build does not already include OAuth client configuration, the app can import a Google OAuth client JSON file in-product
- GooBar then continues into browser OAuth

Recommended first-run flow:
- user opens GooBar
- user sees a simple onboarding panel
- user clicks `Connect Google account`
- app ensures `gws` is available first
- if needed, app imports Google OAuth client JSON before sign-in
- app guides `gws` OAuth login
- app lists connected accounts
- user enables which accounts GooBar should use
- user explicitly confirms onboarding before entering the signed-in home state

## Planning Notes

The first planning track is `auth-first`.

Main decision already made:
- `gws auth login` is the default auth path
- browser cookie or session import is not a v1 feature

## Status

Repository is now in auth/onboarding scaffold stage.
