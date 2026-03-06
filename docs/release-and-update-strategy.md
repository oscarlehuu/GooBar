# GooBar Release And Update Strategy

## Source Of Truth

This document is the source of truth for:
- repo model
- public vs private responsibilities
- release publishing
- in-app update behavior

## Repository Model

GooBar uses two repositories.

### 1. Private source repo

This is the real engineering repo.

It owns:
- source code
- plans and internal docs
- CI/CD pipelines
- signing keys and secrets
- build and release automation

### 2. Public distribution repo

This is not the source code repo.

It exists for:
- `README.md`
- `CHANGELOG.md`
- issue tracking and user feedback
- public release notes
- downloadable app artifacts
- updater metadata
- later public landing-page style presence if needed

The public repo should not be treated as a mirror of the private source repo.

## Update Strategy

Use:
- Tauri updater
- GitHub Releases on the public distribution repo
- GitHub Pages on the public distribution repo for updater metadata

Default user experience:
- app checks for updates
- if a newer version exists, the app can download it
- user sees an in-app update prompt
- after install preparation, user gets `Restart to update`

## Why This Strategy

This setup fits GooBar well because:
- source code stays private
- users still have a public place for downloads and issues
- updater metadata can be hosted cheaply and simply
- signed desktop updates stay under GooBar control

## Public Repo Responsibilities

The public repo should own:
- `CHANGELOG.md`
- release notes
- release assets
- issue templates
- download instructions
- updater manifest files such as `latest.json`

The public repo should not own:
- private implementation details
- signing keys
- CI secrets
- internal planning artifacts

## Private Repo Responsibilities

The private repo should own:
- implementation
- build pipeline
- signing
- packaging
- publish automation into the public repo

This is the only source-of-truth engineering repo.

## Publishing Flow

Recommended flow:

1. code lands in the private repo
2. CI builds GooBar artifacts
3. CI signs update artifacts
4. CI publishes release assets to the public repo
5. CI updates updater metadata in the public repo
6. GooBar clients detect the new version through the updater endpoint

## Updater Hosting

Use GitHub Pages from the public repo for updater metadata.

Examples:
- `latest.json`
- release channel manifests if needed later

Use GitHub Releases from the public repo for downloadable artifacts.

This is the default strategy.

Later, if needed, GooBar may move the updater endpoint to a custom domain such as:
- `updates.goobar.app`

But the repo model stays the same.

## In-App Update Rules

The app should:
- check for updates from the configured updater endpoint
- validate signed updates
- show a clear update prompt
- support `Restart to update`

The app should not:
- depend on the user manually downloading every update
- depend on the user watching GitHub releases manually

## Security Rules

Signing keys stay only in the private source repo and its CI environment.

The public repo may contain:
- signed artifacts
- public changelog
- public release notes
- updater metadata

The public repo must not contain:
- signing keys
- private CI secrets
- internal source code unless the product strategy changes intentionally

## Product Rules

The update experience should feel native and simple.

That means:
- update checks should not block panel open
- update prompts should be clear and low-noise
- downloading and restart should feel like a normal desktop app flow

## Team Rules

Agents must preserve this model:
- private repo = engineering source of truth
- public repo = public distribution and feedback surface

If a future implementation suggests publishing source code to the public repo by default, treat that as a policy violation unless the user explicitly changes strategy.

## Decision Summary

If you need one sentence:

`GooBar keeps source private, uses a separate public repo for changelog/issues/releases, and delivers in-app updates through Tauri updater backed by GitHub Pages and GitHub Releases on the public repo.`
