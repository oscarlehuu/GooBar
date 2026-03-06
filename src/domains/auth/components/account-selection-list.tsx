import { Crown, Plus, Trash2 } from "lucide-react";

import type { ConnectedAccount } from "@/domains/auth/auth-types";
import { Button } from "@/shared/ui/button";
import { Switch } from "@/shared/ui/switch";

interface AccountSelectionListProps {
  accounts: ConnectedAccount[];
  canContinue: boolean;
  isBusy: boolean;
  onContinue: () => void;
  onConnectAnotherAccount: () => void;
  onDisconnectAccount: (email: string) => void;
  onSetDefault: (email: string) => void;
  onToggleAccount: (email: string, enabled: boolean) => void;
}

/**
 * Lists connected Google accounts and lets users choose which ones GooBar actively uses.
 */
export function AccountSelectionList({
  accounts,
  canContinue,
  isBusy,
  onContinue,
  onConnectAnotherAccount,
  onDisconnectAccount,
  onSetDefault,
  onToggleAccount,
}: AccountSelectionListProps) {
  return (
    <div className="space-y-3.5">
      <div className="space-y-1">
        <h2 className="text-[15px] font-semibold text-[var(--color-text)]">
          Choose accounts for GooBar
        </h2>
        <p className="text-[12px] leading-5 text-[var(--color-text-muted)]">
          Connected accounts can stay signed in without all being active inside
          GooBar.
        </p>
      </div>

      <div className="space-y-2.5">
        {accounts.map((account) => (
          <div
            key={account.email}
            className="rounded-[14px] border border-white/6 bg-white/4 p-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-9 items-center justify-center rounded-full bg-[var(--color-panel-strong)] text-[13px] font-semibold uppercase text-[var(--color-accent)]">
                    {account.email.slice(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-[var(--color-text)]">
                      {account.email}
                    </p>
                    <p className="text-[11px] text-[var(--color-text-muted)]">
                      {account.isDefault ? "Default account" : "Connected"}
                    </p>
                  </div>
                </div>
              </div>

              <Switch
                checked={account.isEnabled}
                disabled={isBusy}
                onCheckedChange={(enabled) =>
                  void onToggleAccount(account.email, enabled)
                }
              />
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-white/4 pt-2.5">
              <Button
                disabled={isBusy || account.isDefault}
                size="sm"
                variant={account.isDefault ? "secondary" : "ghost"}
                onClick={() => void onSetDefault(account.email)}
              >
                <Crown className="size-3.5" />
                {account.isDefault ? "Default" : "Set default"}
              </Button>

              <Button
                disabled={isBusy}
                size="sm"
                variant="ghost"
                onClick={() => void onDisconnectAccount(account.email)}
              >
                <Trash2 className="size-3.5" />
                Disconnect
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Button
        className="w-full justify-center"
        disabled={isBusy}
        variant="secondary"
        onClick={() => void onConnectAnotherAccount()}
      >
        <Plus className="size-4" />
        Connect another account
      </Button>

      <Button
        className="w-full justify-center"
        disabled={isBusy || !canContinue}
        onClick={() => void onContinue()}
      >
        Continue to GooBar
      </Button>
    </div>
  );
}
