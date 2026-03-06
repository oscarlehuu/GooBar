# GooBar Auth Brainstorm

## Problem

GooBar needs first-run auth and multi-account onboarding for a macOS menu bar app using:
- Tauri for content UI
- native macOS panel behavior for shell
- `gws` for Google Workspace integration

Question:
- should GooBar use browser OAuth via `gws`
- should it scrape Chrome or Safari cookies or sessions
- or should it use some hybrid

## Options

### 1. Browser OAuth via `gws auth login`

Pros:
- aligned with `gws` native auth path
- already supports multi-account
- credentials are stored per-account by `gws`
- lower long-term maintenance risk
- easier to explain to users
- easier to reason about security boundaries

Cons:
- first-run friction
- OAuth client setup can be annoying in testing mode
- user must explicitly approve scopes

Verdict:
- this should be v1

### 2. Import or decrypt Chrome or Safari cookies/sessions

Pros:
- looks convenient on paper
- could reduce sign-in clicks in theory

Cons:
- bad security posture
- brittle across browser versions and OS changes
- browser storage is not a stable public integration contract
- easy to break user trust
- hard to explain permission model
- hard to support clean logout or account switching
- increases macOS-specific complexity fast

Verdict:
- do not make this the primary auth path
- do not put this in v1

Inference:
- even if technically possible in some cases, it is the wrong product foundation

### 3. Hybrid discovery approach

Possible shapes:
- use `gws` OAuth for actual auth
- optionally help users discover existing accounts
- use `gws auth list` as the source of already connected accounts

Pros:
- keeps auth clean
- still helps multi-account UX
- avoids browser secret scraping

Cons:
- browser-profile discovery adds complexity for weak product gain
- easy to slip from “discovery” into fragile browser integration work

Verdict:
- only the safe part should exist in v1:
  - connect with `gws`
  - list `gws` accounts
  - let user enable or disable accounts inside GooBar
- browser profile discovery is not needed in v1

## Recommended V1

Use:
- GooBar-managed `gws` install or setup when needed
- `gws auth login` for each account
- `gws auth list` for connected account discovery
- GooBar-local account enable or disable state for app usage

Do not use:
- Chrome cookie import
- Safari session import
- browser secret decryption

## UX Recommendation

Do not label the button:
- `Sign in with Gmail`

Use:
- `Connect Google account`
- `Connect another account`

Reason:
- GooBar is not only Gmail
- scopes may cover Gmail, Calendar, Drive

## Recommended User Flow

1. user opens GooBar for the first time
2. app shows a compact onboarding panel
3. primary CTA: `Connect Google account`
4. app checks whether `gws` is available
5. if missing, GooBar installs or sets up `gws` for the user
6. app explains that browser OAuth will open
7. app triggers `gws auth login` with only needed scopes
8. OAuth completes in browser
9. GooBar refreshes connected accounts from `gws auth list`
10. user toggles which connected accounts GooBar should actively use
11. app lands in Gmail-first home view

## Hard Truths

- cookie scraping is the wrong hill to die on
- auth convenience is not worth shaky security and maintenance debt
- the real UX win is not “zero-click auth”, it is “clear connect flow + easy multi-account management”
- if GooBar cannot ship a clean auth story, the rest of the product will feel sketchy

## Risks

- GooBar-owned `gws` installation and update flow must be reliable
- Google testing-mode scope limits mean v1 should request only Gmail, Calendar, and Drive scopes
- account setup copy and recovery UX matter a lot

## Decision

V1 auth must be:
- browser OAuth through `gws`
- explicit account connection
- explicit account selection inside GooBar

V1 auth must not be:
- browser cookie import
- session decryption
- silent account takeover from local browser state

## Unresolved Questions

- should GooBar bundle `gws` or download/install it on demand
- should first-run onboarding connect one account first or encourage adding multiple immediately
