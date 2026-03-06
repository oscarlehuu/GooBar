import { AlertCircle, ArrowRight, ShieldCheck } from "lucide-react";

import { PanelStateCard } from "@/domains/auth/components/panel-state-card";
import { Button } from "@/shared/ui/button";

interface ConnectReadyCardProps {
  isBusy: boolean;
  oauthConfigurationHint: string | null;
  showConfigurationWarning: boolean;
  onConnect: () => void;
}

const READY_TO_CONNECT_BENEFITS = [
  "Check what matters faster",
  "Manage multiple accounts in one place",
  "Open heavy tasks in Google when needed",
] as const;

/**
 * Shows GooBar's primary sign-in CTA with the mock-aligned onboarding copy and OAuth prerequisite hint.
 */
export function ConnectReadyCard({
  isBusy,
  oauthConfigurationHint,
  showConfigurationWarning,
  onConnect,
}: ConnectReadyCardProps) {
  return (
    <PanelStateCard
      body="Bring Gmail, Calendar, and Drive into one compact menu bar app."
      icon={<ShieldCheck className="size-5 text-[var(--color-success)]" />}
      title="Connect your Google workspace"
    >
      <ul className="mt-3 space-y-2 text-[12px] text-[var(--color-text-muted)]">
        {READY_TO_CONNECT_BENEFITS.map((benefit) => (
          <li key={benefit} className="flex items-start gap-2.5">
            <span className="mt-1 flex size-4 shrink-0 items-center justify-center text-[var(--color-success)]">
              •
            </span>
            <span className="flex-1 leading-5">{benefit}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11px] text-[var(--color-text-muted)]">
        Multi-account supported
      </p>
      {showConfigurationWarning ? (
        <div className="mt-3 space-y-2 rounded-[14px] border border-white/8 bg-white/4 p-3">
          <div className="flex items-start gap-2 text-xs text-[var(--color-text-muted)]">
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
            <p>
              This build is missing its Google OAuth setup, so browser sign-in
              cannot open until the bundled config is available.
            </p>
          </div>
          {oauthConfigurationHint ? (
            <p className="text-[11px] leading-5 text-[var(--color-text-subtle)]">
              {oauthConfigurationHint}
            </p>
          ) : null}
        </div>
      ) : null}
      <div className="mt-3">
        <Button
          className="w-full justify-center"
          disabled={isBusy}
          onClick={onConnect}
        >
          Connect Google account
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </PanelStateCard>
  );
}
