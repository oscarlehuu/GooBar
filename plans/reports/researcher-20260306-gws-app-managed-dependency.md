# GWS App-Managed Dependency Research

## Goal

Find the best practical way for GooBar to own `gws` on macOS without pushing install work to the user.

## Official facts

- `gws` supports install via:
  - `npm install -g @googleworkspace/cli`
  - prebuilt binaries from GitHub Releases
  - shell installer
  - build from source with Cargo
- npm package bundles prebuilt native binaries. No Rust toolchain needed.
- latest release currently exposes:
  - macOS tarballs for `aarch64-apple-darwin` and `x86_64-apple-darwin`
  - `dist-manifest.json`
  - `gws-installer.sh`
- `gws auth setup` requires `gcloud`
- `gws auth login` is the normal subsequent desktop login flow
- credentials are encrypted at rest with key in OS keyring
- `GOOGLE_WORKSPACE_CLI_CONFIG_DIR` can override `~/.config/gws`
- `GOOGLE_WORKSPACE_CLI_CLIENT_ID` and `GOOGLE_WORKSPACE_CLI_CLIENT_SECRET` exist

Sources:
- https://raw.githubusercontent.com/googleworkspace/cli/main/README.md
- https://api.github.com/repos/googleworkspace/cli/releases/latest
- https://github.com/googleworkspace/cli/releases/download/v0.6.3/dist-manifest.json

## What not to do

### Do not rely on `npm install -g`

Why:
- requires Node/npm on user machine
- becomes user-managed environment setup
- bad fit for a desktop app UX

### Do not run the shell installer as the default path

Why:
- official installer installs into `~/.cargo/bin`
- installer edits `PATH`
- that is shell-user behavior, not app-managed dependency behavior

### Do not use `gws auth setup` as the main GooBar onboarding path

Why:
- it depends on `gcloud`
- it is aimed at project/client creation automation
- too much setup burden for GooBar users

## Best practical v1 recommendation

Use the prebuilt macOS binary tarball from GitHub Releases.

Implementation shape:

1. GooBar checks whether its managed `gws` binary exists in an app-owned path.
2. If missing, GooBar downloads the correct release tarball for the current CPU arch.
3. Verify checksum from the matching `.sha256` file or release manifest.
4. Extract `gws` into an app-managed directory, not a global shell path.
5. Execute `gws` by absolute path from Rust.

Recommended install location:
- `~/Library/Application Support/GooBar/bin/gws`

Recommended config location:
- set `GOOGLE_WORKSPACE_CLI_CONFIG_DIR` to something app-owned like:
  - `~/Library/Application Support/GooBar/gws`

This keeps GooBar isolated from a user's generic terminal `gws` install.

## Auth implication

GooBar should not ask users to run `gws auth setup`.

Instead:
- GooBar owns the OAuth client configuration
- GooBar runs `gws auth login`
- GooBar passes only the minimum scopes needed for v1

Use only narrow scopes for:
- Gmail
- Calendar
- Drive

Reason:
- `gws` docs warn that unverified apps in testing mode hit scope limits quickly
- the broad `recommended` preset is wrong for GooBar v1

## Recommended architecture boundary

Rust/Tauri should own:
- arch detection
- binary download
- checksum verification
- extraction
- version checks
- command execution

React should only see:
- install state
- auth progress state
- account results
- recoverable errors

## Why this is the right v1 choice

Pros:
- no user terminal requirement
- no Node/npm prerequisite for end users
- no Rust toolchain requirement
- no PATH mutation
- easiest to keep GooBar in control of the full flow
- fits the existing policy that GooBar owns `gws` availability

Cons:
- GooBar must own download + extract + update logic
- GooBar must pin and test a `gws` version
- GooBar must decide when to update `gws` versus when to keep app and CLI versions locked

## Recommended fallback

If managed install fails:
- show a clear in-app error state
- offer retry
- offer manual download link as fallback

Manual install should remain fallback only.

## Concrete v1 recommendation

Use this path:
- ship GooBar with no global `gws` assumption
- on first Google flow, auto-install pinned `gws` release binary into app support dir
- set `GOOGLE_WORKSPACE_CLI_CONFIG_DIR` to GooBar-owned config dir
- provide GooBar-managed OAuth client env vars
- call `gws auth login --scopes drive,gmail,calendar`
- list accounts with `gws auth list`

## Brutal truth

The shell installer and npm global install are fine for developers.
They are the wrong default UX for GooBar users.

The prebuilt tarball route is the cleanest app-managed path.

## Unresolved questions

- Bundle `gws` inside the GooBar app from day one, or download on first use?
- Pin one `gws` version per GooBar release, or allow GooBar to update `gws` independently?
