import { CheckCircle2, RefreshCw } from "lucide-react";

import type { ConnectedAccount } from "@/domains/auth/auth-types";
import { PanelStateCard } from "@/domains/auth/components/panel-state-card";
import { Button } from "@/shared/ui/button";

interface ConnectedReadyCardProps {
  accounts: ConnectedAccount[];
  isBusy: boolean;
  onRefreshAccounts: () => void;
}

/**
 * Confirms GooBar finished auth onboarding and shows the active default account.
 */
export function ConnectedReadyCard({
  accounts,
  isBusy,
  onRefreshAccounts,
}: ConnectedReadyCardProps) {
  const defaultAccount =
    accounts.find((account) => account.isDefault && account.isEnabled) ??
    accounts.find((account) => account.isEnabled) ??
    accounts[0] ??
    null;

  return (
    <PanelStateCard
      action={
        <Button
          className="w-full justify-center"
          disabled={isBusy}
          variant="secondary"
          onClick={onRefreshAccounts}
        >
          <RefreshCw className="size-4" />
          Refresh accounts
        </Button>
      }
      body="Auth is complete and GooBar knows which accounts should be active. Gmail-first work can build on top of this state."
      icon={<CheckCircle2 className="size-5 text-[var(--color-success)]" />}
      title="GooBar is ready"
    >
      {defaultAccount ? (
        <div className="mt-3 rounded-[12px] bg-white/4 px-3 py-3 text-[12px] text-[var(--color-text-muted)]">
          Default account: <span className="text-[var(--color-text)]">{defaultAccount.email}</span>
        </div>
      ) : null}
    </PanelStateCard>
  );
}
