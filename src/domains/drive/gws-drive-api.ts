import { invoke } from "@tauri-apps/api/core";

import type { DriveHomeResult } from "@/domains/drive/drive-types";

/**
 * Loads GooBar's Drive home payload for the enabled accounts and optional search query.
 */
export async function getDriveHome(query?: string) {
  return invoke<DriveHomeResult>("get_drive_home", {
    query: query?.trim() ? query.trim() : null,
  });
}
