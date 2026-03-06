# GooBar Brainstorm Summary

## Product framing

GooBar nên được định nghĩa là:

`A fast multi-account Google inbox for the menu bar.`

Không nên định nghĩa là full Google Workspace desktop replacement. Menu bar hợp với quick access, quick actions, lightweight notifications. Không hợp với editing-heavy workflows.

## What `gws` is good for

- `gws` build command surface động từ Google Discovery Service.
- Structured JSON output, hợp để GooBar parse rồi render UI.
- Hỗ trợ multi-account sẵn qua `gws auth login --account`, `gws auth list`, `gws auth default`.
- Có thể giới hạn scope theo service để tránh OAuth consent quá nặng.

Sources:

- [https://github.com/googleworkspace/cli](https://github.com/googleworkspace/cli)
- [https://developers.google.com/discovery](https://developers.google.com/discovery)

## Feasibility buckets

### Should build first

- Gmail unread inbox, search, preview, archive, star, mark read/unread
- Drive recent files, starred, shared-with-me, search, open, copy link
- Calendar upcoming events, next meeting, join Meet, quick create event
- Multi-account switcher and per-account badge
- Polling-based notifications for Gmail unread delta and upcoming meetings

### Possible but needs extra architecture

- True realtime Gmail notifications
- True realtime Calendar notifications
- Unified notification center across multiple Google products
- Cross-account sync state, dedupe, retry, caching, sleep/wake recovery
- Notification relevance and suppression logic

### Technically possible but poor v1 fit

- Full Docs/Sheets/Slides editing in-app
- Full Gmail client replacement
- Full Drive file manager replacement
- Full Google Chat client
- Admin SDK and enterprise dashboards
- AI automation over all Workspace data

## Product priority

### P0

- Menubar shell
- Account manager
- `gws` command runner
- JSON parsing
- Open web/native deep links

### P1

- Gmail quick triage
- Calendar next-up and join flow
- Drive recent/search/open
- Multi-account support

### P2

- Local cache
- Keyboard-first actions
- Snooze notifications
- Account filters

### P3

- Realtime infra with Pub/Sub or webhooks
- Workspace Events API integrations for Chat, Drive, Meet
- AI summaries and workflow automation

## Hard truths

- `gws` solves API access, not desktop sync architecture.
- Notification infra is the real complexity, not email/file/event reads.
- Gmail push is Pub/Sub-based and Google still recommends poll-based sync for user-owned devices.
- Calendar push requires an HTTPS webhook receiver.
- Workspace Events API is not a unified answer for Gmail + Calendar + Drive + everything.

Sources:

- [https://developers.google.com/workspace/gmail/api/guides/push](https://developers.google.com/workspace/gmail/api/guides/push)
- [https://developers.google.com/workspace/calendar/api/guides/push](https://developers.google.com/workspace/calendar/api/guides/push)
- [https://developers.google.com/workspace/events](https://developers.google.com/workspace/events)

## Recommended v1

- Gmail unread/search/archive
- Calendar upcoming/join/create
- Drive recent/search/open
- Multi-account switching
- Smart polling notifications

## Success criteria

- User can stay out of Gmail/Drive/Calendar web tabs for frequent quick checks
- User can operate multiple Google accounts from one status bar app
- Notifications are useful without feeling noisy
- App remains lightweight and stable on desktop

## Open questions

- Native stack: Electron, Tauri, or pure Swift menu bar app?
- Local store: SQLite, JSON cache, or no persistence at first?
- Notification philosophy: counts only, or actual item-level alerts?

