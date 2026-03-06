import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AccountSelectionList } from "@/domains/auth/components/account-selection-list";

describe("AccountSelectionList", () => {
  it("renders connected accounts and forwards account actions", () => {
    const onConnectAnotherAccount = vi.fn();
    const onDisconnectAccount = vi.fn();
    const onSetDefault = vi.fn();
    const onToggleAccount = vi.fn();

    render(
      <AccountSelectionList
        accounts={[
          {
            email: "primary@example.com",
            isDefault: true,
            isEnabled: true,
          },
          {
            email: "secondary@example.com",
            isDefault: false,
            isEnabled: false,
          },
        ]}
        canContinue
        isBusy={false}
        onContinue={vi.fn()}
        onConnectAnotherAccount={onConnectAnotherAccount}
        onDisconnectAccount={onDisconnectAccount}
        onSetDefault={onSetDefault}
        onToggleAccount={onToggleAccount}
      />,
    );

    expect(screen.getByText("Choose accounts for GooBar")).toBeInTheDocument();
    expect(screen.getByText("primary@example.com")).toBeInTheDocument();
    expect(screen.getByText("secondary@example.com")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /connect another account/i }));
    expect(onConnectAnotherAccount).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByRole("button", { name: /disconnect/i })[0]!);
    expect(onDisconnectAccount).toHaveBeenCalledWith("primary@example.com");
  });
});
