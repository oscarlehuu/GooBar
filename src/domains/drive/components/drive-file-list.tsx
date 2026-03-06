import type { ElementType } from "react";

import {
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Folder,
  Presentation,
  Star,
} from "lucide-react";

import type { DriveFileItem } from "@/domains/drive/drive-types";

interface DriveFileListProps {
  emptyMessage: string;
  files: DriveFileItem[];
  onOpenFile: (url: string | null) => Promise<void>;
  title: string;
}

/**
 * Renders one Drive file section with compact rows sized for the GooBar panel.
 */
export function DriveFileList({
  emptyMessage,
  files,
  onOpenFile,
  title,
}: DriveFileListProps) {
  return (
    <section className="space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-subtle)]">
        {title}
      </p>

      {files.length === 0 ? (
        <div className="rounded-[16px] border border-white/8 bg-white/4 px-4 py-5 text-center text-[13px] text-[var(--color-text-muted)]">
          {emptyMessage}
        </div>
      ) : (
        <div className="space-y-1.5">
          {files.map((file) => (
            <DriveFileRow
              key={`${file.accountEmail}:${file.id}`}
              file={file}
              onOpenFile={onOpenFile}
            />
          ))}
        </div>
      )}
    </section>
  );
}

interface DriveFileRowProps {
  file: DriveFileItem;
  onOpenFile: (url: string | null) => Promise<void>;
}

/**
 * Shows one Drive file with type, relative edit time, and account context.
 */
function DriveFileRow({ file, onOpenFile }: DriveFileRowProps) {
  const presentation = getDriveFilePresentation(file.mimeType);

  return (
    <button
      className="flex w-full items-center gap-3 rounded-[14px] border border-white/6 bg-white/4 px-3 py-2.5 text-left transition-colors hover:bg-white/7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]/70"
      type="button"
      onClick={() => void onOpenFile(file.webViewLink)}
    >
      <div
        className={`flex size-9 shrink-0 items-center justify-center rounded-[11px] ${presentation.surfaceClass}`}
      >
        <presentation.icon className={`size-4 ${presentation.iconClass}`} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-[13px] font-medium text-[var(--color-text)]">
            {file.name}
          </p>
          {file.isStarred ? (
            <Star className="size-3.5 shrink-0 fill-[var(--color-accent)] text-[var(--color-accent)]" />
          ) : null}
        </div>
        <p className="truncate text-[11px] text-[var(--color-text-muted)]">
          {formatDriveFileMeta(file)}
        </p>
      </div>

      <ExternalLink className="size-3.5 shrink-0 text-[var(--color-text-subtle)]" />
    </button>
  );
}

interface DriveFilePresentation {
  icon: ElementType;
  iconClass: string;
  surfaceClass: string;
}

/**
 * Maps Google Drive mime types into the compact color/icon treatment used in the mock.
 */
function getDriveFilePresentation(mimeType: string): DriveFilePresentation {
  if (mimeType === "application/vnd.google-apps.folder") {
    return {
      icon: Folder,
      iconClass: "text-[var(--color-text-muted)]",
      surfaceClass: "bg-white/6",
    };
  }

  if (mimeType.includes("spreadsheet")) {
    return {
      icon: FileSpreadsheet,
      iconClass: "text-[#34a853]",
      surfaceClass: "bg-[#34a853]/15",
    };
  }

  if (mimeType.includes("presentation")) {
    return {
      icon: Presentation,
      iconClass: "text-[#fbbc04]",
      surfaceClass: "bg-[#fbbc04]/15",
    };
  }

  if (mimeType.includes("pdf")) {
    return {
      icon: FileText,
      iconClass: "text-[#ea4335]",
      surfaceClass: "bg-[#ea4335]/15",
    };
  }

  return {
    icon: FileText,
    iconClass: "text-[#4285f4]",
    surfaceClass: "bg-[#4285f4]/15",
  };
}

/**
 * Builds the compact metadata string shown under each Drive file name.
 */
function formatDriveFileMeta(file: DriveFileItem) {
  const parts = [formatRelativeTime(file.modifiedTime), file.accountEmail];

  if (file.isShared) {
    parts.push("Shared");
  }

  return parts.filter(Boolean).join(" • ");
}

/**
 * Turns an RFC3339 Drive timestamp into a short relative label for the menu bar panel.
 */
function formatRelativeTime(timestamp: string | null) {
  if (!timestamp) {
    return "Recently edited";
  }

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return "Recently edited";
  }

  const minutes = Math.round((date.getTime() - Date.now()) / 60000);
  const relativeFormatter = new Intl.RelativeTimeFormat("en", {
    numeric: "auto",
  });

  if (Math.abs(minutes) < 60) {
    return relativeFormatter.format(minutes, "minute");
  }

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) {
    return relativeFormatter.format(hours, "hour");
  }

  const days = Math.round(hours / 24);
  return relativeFormatter.format(days, "day");
}
