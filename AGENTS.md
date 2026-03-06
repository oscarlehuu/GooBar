# AGENTS.md

## Project Identity

`GooBar` is a macOS status bar app that brings the most useful parts of Google Workspace into one lightweight, multi-account desktop surface.

This project is **not** trying to replace Gmail, Drive, Calendar, Docs, or the Google web apps.

The correct framing is:

`A fast multi-account Google inbox for the menu bar.`

Core value:
- reduce tab switching
- reduce context switching
- surface important Google info faster
- enable quick actions without opening full websites

## Required Reading

Before making architecture, tray, window, or shell UI decisions, read:

- `./docs/tech-stack-reference.md`
- `./docs/release-and-update-strategy.md` for repo model, releases, and updater behavior

That file is the source of truth for:
- the chosen stack direction
- the OpenUsage-style shell pattern
- the native-feeling anchored panel requirement
- pinned upstream references for Tauri, macOS panel behavior, and `gws`
- release/update strategy lives in `./docs/release-and-update-strategy.md`

## Stakeholder Context

Assume the user is the Product Manager, not the developer.

That means:
- explain decisions in product and UX terms, not only implementation terms
- do not rely on the user to manually fix setup or environment issues
- always leave the app in a state that the user can verify as directly as possible

## Primary Product Rules

Always optimize for:
- fast glanceability
- quick actions
- low cognitive load
- keyboard-first flows where useful
- multi-account support from day one
- performance by default

Performance means:
- fast startup
- fast panel open time
- low idle CPU usage
- low memory overhead
- minimal blocking when invoking `gws`
- avoid unnecessary background work

Do not optimize for:
- full in-app document editing
- full-feature app replacements
- enterprise admin workflows
- broad feature coverage at the cost of focus

When in doubt:
- prefer opening the relevant Google web page over rebuilding a complex UI
- prefer a small native action over a large embedded workflow
- prefer polling over realtime infra for v1
- prefer fewer high-value services over many shallow integrations
- prefer the simpler and faster implementation path if product value is similar

## Verification And Setup Rules

Agents must install and bootstrap what is needed so the app can be verified.

That means:
- install project dependencies before asking for verification
- do not stop at code or config changes if the app still cannot be run locally
- run the appropriate install, build, or dev setup needed for the current phase whenever possible
- if setup is blocked, explain the blocker clearly and keep it minimal
- prefer repo-defined scripts over raw tool invocations when the repo provides a stable wrapper

The user should not need to behave like the repo maintainer just to see progress.

For external CLI dependencies:
- GooBar should install and manage required CLI tools for the user when practical
- do not require the user to manually install `gws` for the normal product flow
- if `gws` is missing when a Google feature is needed, GooBar should detect that and drive install/setup itself
- manual CLI installation is a fallback only, not the default user experience

For local desktop app verification:
- do not assume the app inside `/Applications` is already the newest build
- before asking the user to test, replace the installed app bundle with the latest built app when practical
- prefer a fresh app bundle install over telling the user to manually find and open a build artifact
- do not wipe caches, preferences, or other user data by default
- only reset app state when the task requires a clean-state test or the user explicitly asks for it

## Function Documentation Rules

All functions must have doc comments that show useful hover snippets in the editor.

This rule applies to:
- TypeScript functions
- React hooks
- Rust functions
- Tauri commands
- domain use-case functions
- integration helpers

Use:
- `/** ... */` JSDoc-style comments in TypeScript
- `///` rustdoc comments in Rust

Minimum expectation for every function:
- what the function does
- the most important input or assumption
- the important return value or side effect

Keep function docs:
- short
- practical
- hover-friendly
- focused on behavior, not implementation trivia

Document especially clearly when a function:
- calls `gws`
- mutates local state
- writes to storage
- triggers notifications
- invokes native shell behavior
- has performance-sensitive behavior

The goal is that hovering a function name should immediately explain why it exists and what it affects.

## Project Structure Policy

Code structure must be domain-first.

Use root-level areas like:
- `domains`
- `integrations`
- `shell`
- `shared`
- `app`
- `storage`

Do not organize the project around generic technical layers like:
- `services`
- `controllers`
- `repositories`

Important nuance:
- domain folders may contain internal `services` or Rust-style modules if they are scoped to that domain
- the ban is on making those generic layers the top-level architecture

Examples:
- good: `domains/auth`, `domains/gmail`, `domains/drive`
- good: `domains/auth/services` if the domain genuinely needs it
- bad: `src/services/auth-service.ts` as the default architecture
- bad: `src/controllers`, `src/repositories` as root patterns

The structure should make the product visible in the filesystem.

## Data Handling Policy

Use privacy-strict defaults.

Never log:
- OAuth tokens
- refresh tokens
- raw authorization headers
- full Gmail message bodies
- sensitive user content copied from Google services

Avoid logging by default:
- full email addresses
- full file names
- detailed Google payloads

If account or content identifiers must appear in logs:
- prefer redacted or shortened values
- keep logs useful for debugging without exposing user data

Caching rules:
- cache only what the product needs
- prefer metadata over full content
- do not persist sensitive data casually
- keep retention small and practical

## Verification Policy

Every implementation task must leave behind a verification path.

Minimum requirement:
- app or affected feature can be run locally
- verification command is known and executable
- setup needed for verification has already been done by the agent when possible

If a task changes UI:
- include a short QA note
- include a screenshot or equivalent visual verification when practical

If a task changes backend or integration behavior:
- include the command or flow used to verify it

Do not mark work as complete if the user still cannot reasonably verify the outcome.

## Performance Policy

Use strict performance defaults.

Rules:
- do not block panel open with network, `gws`, or storage work
- do not introduce background polling unless it is necessary for a user-facing feature
- keep default polling conservative and intentional
- avoid large dependencies without clear product value
- prefer incremental loading over loading everything at once
- avoid unnecessary re-renders and animation on hot paths

Performance-sensitive areas:
- tray click to panel open
- first app startup
- first signed-in load
- background polling
- notification computation
- `gws` command execution and parsing

Every performance-sensitive change should prefer the lighter option unless product value clearly justifies extra cost.

## State Ownership Policy

State ownership must stay explicit.

Rules:
- `gws` owns credentials and Google auth state
- Rust/Tauri owns domain orchestration, integration results, local persistence, and native shell behavior
- React owns transient UI state and presentation state

Do not duplicate ownership casually.

Examples:
- GooBar may store enabled accounts and default account locally
- GooBar should not re-own token lifecycle that belongs to `gws`
- React may show cached domain data, but Rust remains the durable source for persisted app state

When in doubt:
- durable and integration-facing state belongs on the Rust side
- temporary view state belongs on the React side

## Technical Strategy

Use the Google Workspace CLI (`gws`) as the first integration layer whenever possible.

Use an `OpenUsage-style` app shell:
- `Tauri 2 + React + TypeScript` for the content UI
- `Vite` for frontend tooling
- `Tailwind CSS` for styling
- `shadcn/ui` for base app components
- `Radix UI` primitives where low-level control is needed
- `Framer Motion` for intentional motion only
- native macOS panel behavior for the shell
- anchored status bar interaction as a hard requirement
- `bun` as the default JavaScript package manager and script runner

Reasons:
- it already supports multi-account auth
- it exposes Google Workspace APIs through commands
- it returns machine-readable data that GooBar can parse
- it reduces direct API plumbing for early versions

Important:
- `gws` helps with API access, not product design
- `gws` does not solve notification architecture by itself
- validate real command support before promising a feature in implementation
- GooBar should own `gws` availability for the user, including detection and installation flow
- do not ship a generic popup window that only happens to open from the tray
- the panel must feel visually and behaviorally anchored to the status bar icon
- if there is a conflict, prefer native-feeling shell behavior over a simpler pure-Tauri implementation
- if there is a conflict, prefer the faster and lighter solution unless product value clearly justifies extra cost
- default JS tooling commands should use `bun`, not `npm`, `pnpm`, or `yarn`, unless a concrete compatibility issue forces fallback

## V1 Product Scope

V1 should focus on three services:

1. Gmail
2. Calendar
3. Drive

Everything else is secondary until these three are solid.

## Service Priority

Build services in this order unless there is a strong product reason not to:

1. Gmail
Reason: highest daily frequency, strongest pain point, best fit for menu bar quick triage

2. Calendar
Reason: time-sensitive, ideal for reminders and fast join flows

3. Drive
Reason: strong utility for search and recent files, but lower urgency than mail and meetings

4. Meet
Reason: mostly useful as a join surface, not as a standalone product area

5. Tasks
Reason: useful for some users, but lower demand than Gmail and Calendar

6. Docs / Sheets / Slides
Reason: strong open-preview utility, weak in-app editing fit for menu bar

7. Chat
Reason: easy to overbuild, weak fit for early menu bar product

Cross-cutting priority after the core services:

- Notifications infrastructure
Reason: useful, but should only be added after Gmail, Calendar, and Drive flows are proven

## Service Capability Roadmap

### 1. Gmail

`Priority: P1`

Build first:
- unread inbox list
- thread preview
- open full thread in browser
- mark read / unread
- archive
- star / unstar
- search
- quick compose
- quick reply for simple text replies

Good later:
- labels
- move to folder-style views if justified
- attachment shortcuts
- snooze
- richer thread actions

Do not build early:
- full Gmail replacement
- full rich-text composer
- advanced filter management
- settings-heavy mailbox features

Why Gmail first:
- highest frequency workflow
- strongest “I do not want to open the website” use case
- best mix of glanceable info and lightweight actions

### 2. Calendar

`Priority: P1`

Build early:
- upcoming events list
- next meeting countdown
- join Google Meet
- open event in browser
- quick create event
- maybe RSVP if the command path is straightforward

Good later:
- daily agenda view
- account-specific agenda filters
- reminder customization
- simple availability hints

Do not build early:
- complex calendar editing UI
- scheduling assistant clone
- full calendar management surface

Why Calendar is early:
- high urgency
- great fit for notification and status bar surfaces
- “join next meeting now” is very valuable

### 3. Drive

`Priority: P2`

Build early:
- recent files
- starred files
- shared-with-me
- search
- open file or folder
- copy share link
- basic preview metadata

Good later:
- drag and drop upload
- download
- move or organize file
- create folder
- stronger preview flows

Do not build early:
- full file manager replacement
- complex sharing permission editor
- Finder-like browsing experience

Why Drive is after Gmail and Calendar:
- useful, but usually less urgent than unread mail or upcoming meetings
- can become a scope trap if treated like a desktop file manager

### 4. Notifications

`Priority: P2 after core Gmail + Calendar + Drive flows`

Add after the core service flows are stable:
- unread count delta
- next meeting alerts
- lightweight recent change alerts if signal quality is good

Implementation rule:
- use smart local polling first
- keep notifications sparse and relevant
- dedupe across accounts where possible

Do not build early:
- full realtime infra
- noisy per-item spam
- over-complex rules engine

Important:
- Gmail realtime push is more complex than it looks
- Calendar push also requires more infrastructure than a local app should start with
- v1 should prefer robust polling over fragile pseudo-realtime behavior

### 5. Meet

`Priority: P3`

Build only the practical slice:
- join next meeting
- show meeting link
- open meeting details

Do not build:
- in-app meeting client
- media controls as a major product area unless there is a clear demand

### 6. Tasks

`Priority: P3`

Possible later:
- view task list
- mark complete
- quick add task

Do not prioritize over Gmail, Calendar, or Drive.

### 7. Docs / Sheets / Slides

`Priority: P4`

Reasonable scope:
- recent documents
- open in browser
- maybe quick metadata preview

Do not build early:
- in-app editors
- formatting workflows
- collaboration surfaces

### 8. Chat

`Priority: P4`

Possible later:
- unread count
- recent conversations
- open conversation in browser

Do not build early:
- full chat client
- heavy realtime messaging infrastructure

## Multi-Account Rules

Multi-account is a core product requirement, not an optional extra.

Agents should assume:
- users may have personal and work Google accounts active at the same time
- every core service should be account-aware
- account context should always be visible in actions and notifications
- switching accounts should be fast and low-friction

Build expectations:
- list connected accounts
- switch active account quickly
- support per-action account targeting where useful
- avoid ambiguous actions when multiple accounts are present

## Non-Goals

Do not treat these as near-term goals:
- full Google Workspace desktop suite
- Docs / Sheets / Slides editing
- Gmail desktop-class replacement
- Drive replacement for Finder
- enterprise admin tooling
- AI agent that manages all of Workspace automatically

## UX Guardrails

The menu bar is a constrained surface.

Always prefer:
- short lists
- clear badges
- fast search
- one-click actions
- deep links to the full Google app for heavy tasks

Avoid:
- dense dashboards
- huge side panels
- configuration-heavy flows
- forcing users to stay inside GooBar for complex tasks

## Build Order

Implement in this order:

1. menubar shell
2. account connection and switching
3. Gmail quick triage
4. Calendar next-up and join flow
5. Drive recent and search
6. notification polling
7. caching and quality improvements
8. only then consider secondary services

## Decision Filter

Before adding any feature, ask:

1. Does this save users from opening a Google website frequently?
2. Is this action fast enough for a menu bar context?
3. Is this useful across multiple accounts?
4. Can this be implemented cleanly with `gws` or a thin wrapper around it?
5. Would opening the browser be simpler and better?

If the answer to most of these is `no`, the feature should probably not be built now.

## Default Recommendation For Agents

If no more specific instruction exists:
- work on Gmail first
- then Calendar
- then Drive
- keep notifications simple
- keep the app lightweight
- do not expand scope into full app replacements

## Current Product Summary

If you need a one-line definition to align implementation:

`GooBar is a macOS menu bar app for fast multi-account Gmail, Calendar, Drive, and practical Google notifications.`
