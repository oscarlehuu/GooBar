import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DriveHomePanel } from "@/domains/drive/components/drive-home-panel";

const openUrlMock = vi.fn();
const useDriveHomeMock = vi.fn();

vi.mock("@tauri-apps/plugin-opener", () => ({
  openUrl: (...args: unknown[]) => openUrlMock(...args),
}));

vi.mock("@/domains/drive/use-drive-home", () => ({
  useDriveHome: (...args: unknown[]) => useDriveHomeMock(...args),
}));

describe("DriveHomePanel", () => {
  it("renders Drive files and forwards quick actions", () => {
    const onRefreshAccounts = vi.fn().mockResolvedValue(undefined);

    useDriveHomeMock.mockReturnValue({
      errorMessage: null,
      files: [
        {
          accountEmail: "work@company.com",
          id: "file-1",
          isShared: true,
          isStarred: false,
          mimeType: "application/pdf",
          modifiedTime: "2026-03-06T04:30:00Z",
          name: "Quarterly plan.pdf",
          ownerEmail: null,
          ownerName: null,
          webViewLink: "https://drive.google.com/file/d/file-1/view",
        },
      ],
      hasSearched: false,
      isLoading: false,
      isRefreshing: false,
      reload: vi.fn().mockResolvedValue(undefined),
      searchValue: "",
      setSearchValue: vi.fn(),
      warnings: [],
    });

    render(
      <DriveHomePanel
        accounts={[
          {
            email: "work@company.com",
            isDefault: true,
            isEnabled: true,
          },
        ]}
        isBusy={false}
        onRefreshAccounts={onRefreshAccounts}
      />,
    );

    expect(screen.getByLabelText(/search drive/i)).toBeInTheDocument();
    expect(screen.getByText("Quarterly plan.pdf")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /refresh accounts/i }));
    expect(onRefreshAccounts).toHaveBeenCalledTimes(1);
  });
});
