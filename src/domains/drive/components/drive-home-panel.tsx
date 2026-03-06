import { startTransition } from "react";

import { openUrl } from "@tauri-apps/plugin-opener";
import { ExternalLink, RefreshCw, Search } from "lucide-react";

import type { ConnectedAccount } from "@/domains/auth/auth-types";
import { DriveFileList } from "@/domains/drive/components/drive-file-list";
import {
  DriveHomeBanner,
  DriveHomeStatusPill,
} from "@/domains/drive/components/drive-home-supporting-ui";
import { useDriveHome } from "@/domains/drive/use-drive-home";
import { Button } from "@/shared/ui/button";
import { Spinner } from "@/shared/ui/spinner";

interface DriveHomePanelProps {
  accounts: ConnectedAccount[];
  isBusy: boolean;
  onRefreshAccounts: () => Promise<void>;
}

/**
 * Shows GooBar's signed-in Drive surface using real gws-backed data from enabled accounts.
 */
export function DriveHomePanel({
  accounts,
  isBusy,
  onRefreshAccounts,
}: DriveHomePanelProps) {
  const enabledAccounts = accounts.filter((account) => account.isEnabled);
  const defaultAccount =
    accounts.find((account) => account.isDefault && account.isEnabled) ??
    enabledAccounts[0];
  const accountKey = enabledAccounts
    .map((account) => account.email)
    .sort()
    .join("|");
  const {
    errorMessage,
    files,
    hasSearched,
    isLoading,
    isRefreshing,
    reload,
    searchValue,
    setSearchValue,
    warnings,
  } = useDriveHome(accountKey, enabledAccounts.length > 0);
  const recentFiles = hasSearched ? files : files.slice(0, 6);
  const recentFileIds = new Set(recentFiles.map((file) => file.id));
  const starredFiles = hasSearched
    ? []
    : files
        .filter((file) => file.isStarred && !recentFileIds.has(file.id))
        .slice(0, 4);

  /**
   * Opens the generic Google Drive surface in the browser when the panel needs a full web fallback.
   */
  const openDriveHome = async () => {
    await openUrl("https://drive.google.com/drive/my-drive");
  };

  /**
   * Opens a Drive file when GooBar has a deep link, otherwise falls back to the Drive web app.
   */
  const openDriveFile = async (webViewLink: string | null) => {
    if (!webViewLink) {
      await openDriveHome();
      return;
    }

    await openUrl(webViewLink);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
        <div className="rounded-[18px] border border-white/8 bg-white/4 p-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--color-text-subtle)]">
            Drive focus
          </p>
          <h2 className="mt-1 text-[1.05rem] font-semibold text-[var(--color-text)]">
            Recent files across active accounts
          </h2>
          <p className="mt-1 text-[12px] leading-5 text-[var(--color-text-muted)]">
            {enabledAccounts.length} account{enabledAccounts.length === 1 ? "" : "s"} active
            {defaultAccount ? ` • Default ${defaultAccount.email}` : ""}
          </p>
        </div>

        <Button
          className="h-full min-w-[5.75rem] flex-col gap-1 rounded-[18px] px-3 py-3"
          disabled={isBusy || isRefreshing}
          size="sm"
          type="button"
          variant="secondary"
          onClick={() => void reload()}
        >
          {isRefreshing ? <Spinner /> : <RefreshCw className="size-4" />}
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <DriveHomeStatusPill label={`${files.length} files ready`} />
        <DriveHomeStatusPill label={`${enabledAccounts.length} enabled accounts`} />
        {defaultAccount ? (
          <DriveHomeStatusPill label={`Default ${defaultAccount.email}`} />
        ) : null}
      </div>

      <label className="flex items-center gap-2 rounded-[14px] border border-white/8 bg-white/4 px-3 py-2.5">
        <Search className="size-4 shrink-0 text-[var(--color-text-subtle)]" />
        <input
          aria-label="Search Drive"
          className="min-w-0 flex-1 bg-transparent text-[13px] text-[var(--color-text)] outline-none placeholder:text-[var(--color-text-subtle)]"
          placeholder="Search Drive..."
          value={searchValue}
          onChange={(event) => {
            const nextValue = event.target.value;
            startTransition(() => {
              setSearchValue(nextValue);
            });
          }}
        />
        {isRefreshing && !isLoading ? <Spinner /> : null}
      </label>

      {warnings.map((warning) => (
        <DriveHomeBanner key={warning} tone="warning">
          {warning}
        </DriveHomeBanner>
      ))}

      {errorMessage ? (
        <DriveHomeBanner tone="danger">{errorMessage}</DriveHomeBanner>
      ) : null}

      {isLoading ? (
        <div className="rounded-[18px] border border-white/8 bg-white/4 px-4 py-8 text-center text-[13px] text-[var(--color-text-muted)]">
          <div className="mx-auto flex w-fit items-center gap-2">
            <Spinner />
            Loading Drive files.
          </div>
        </div>
      ) : (
        <>
          <DriveFileList
            emptyMessage={
              hasSearched
                ? "No Drive files matched this search yet."
                : "No recent Drive files are available yet."
            }
            files={recentFiles}
            title={hasSearched ? "Search results" : "Recent files"}
            onOpenFile={openDriveFile}
          />

          {!hasSearched ? (
            <DriveFileList
              emptyMessage="No starred Drive files are visible in the current feed."
              files={starredFiles}
              title="Starred"
              onOpenFile={openDriveFile}
            />
          ) : null}
        </>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Button
          className="w-full justify-center"
          disabled={isBusy}
          type="button"
          variant="secondary"
          onClick={() => void openDriveHome()}
        >
          <ExternalLink className="size-4" />
          Open Drive
        </Button>

        <Button
          className="w-full justify-center"
          disabled={isBusy}
          type="button"
          variant="ghost"
          onClick={() => void onRefreshAccounts()}
        >
          Refresh accounts
        </Button>
      </div>
    </div>
  );
}
