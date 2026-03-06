export interface DriveFileItem {
  accountEmail: string;
  id: string;
  isShared: boolean;
  isStarred: boolean;
  mimeType: string;
  modifiedTime: string | null;
  name: string;
  ownerEmail: string | null;
  ownerName: string | null;
  webViewLink: string | null;
}

export interface DriveHomeResult {
  files: DriveFileItem[];
  warnings: string[];
}
