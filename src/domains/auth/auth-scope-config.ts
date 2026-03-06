/**
 * Lists the narrow Google scopes GooBar needs for auth-first and Gmail-first work.
 */
export const AUTH_SCOPES = [
  "https://www.googleapis.com/auth/gmail.modify",
  "https://www.googleapis.com/auth/gmail.send",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/drive.metadata.readonly",
] as const;
