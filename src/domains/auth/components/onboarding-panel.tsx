import type { RefObject } from "react";

import {
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { AccountSelectionList } from "@/domains/auth/components/account-selection-list";
import { ConnectedReadyCard } from "@/domains/auth/components/connected-ready-card";
import { ConnectReadyCard } from "@/domains/auth/components/connect-ready-card";
import { PanelShell } from "@/domains/auth/components/panel-shell";
import { PanelStateCard } from "@/domains/auth/components/panel-state-card";
import { useAuthOnboarding } from "@/domains/auth/use-auth-onboarding";
import { Button } from "@/shared/ui/button";
import { Progress } from "@/shared/ui/progress";
import { Spinner } from "@/shared/ui/spinner";

interface OnboardingPanelProps {
  anchorX: number;
  isHeightClamped: boolean;
  panelHeight: number;
  panelRef: RefObject<HTMLDivElement | null>;
  suspendPanelAutoHide: (durationMs?: number) => Promise<void>;
}

const STATUS_LABEL_BY_PANEL_STATE: Record<string, string> = {
  "accounts-loaded": "Accounts",
  "connected-home": "Ready",
  error: "Attention",
  loading: "Starting",
  "missing-gws": "Tools",
  "ready-to-connect": "Onboarding",
  "waiting-browser-auth": "Auth...",
};

/**
 * Renders GooBar's first-run auth flow inside a compact panel-friendly surface.
 */
export function OnboardingPanel({
  anchorX,
  isHeightClamped,
  panelHeight,
  panelRef,
  suspendPanelAutoHide: _suspendPanelAutoHide,
}: OnboardingPanelProps) {
  const reduceMotion = useReducedMotion();
  const {
    bootstrapState,
    connectedCount,
    errorMessage,
    isBusy,
    panelState,
    chooseDefaultAccount,
    connectAccount,
    finishOnboarding,
    installGws,
    reloadAccounts,
    removeAccount,
    returnToCurrentStep,
    retryLastAction,
    toggleAccount,
  } = useAuthOnboarding();
  const canContinue = bootstrapState.accounts.some(
    (account) => account.isEnabled && account.isDefault,
  );
  const showConfigurationWarning = !bootstrapState.oauthConfigured;

  return (
    <PanelShell
      anchorX={anchorX}
      connectedCount={connectedCount}
      isHeightClamped={isHeightClamped}
      panelHeight={panelHeight}
      panelRef={panelRef}
      statusLabel={STATUS_LABEL_BY_PANEL_STATE[panelState] ?? "GooBar"}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={panelState}
          animate={reduceMotion ? undefined : { opacity: 1, scale: 1 }}
          initial={reduceMotion ? undefined : { opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          {panelState === "loading" ? (
            <PanelStateCard
              body="Checking GooBar setup."
              icon={<Spinner />}
              title="Preparing GooBar"
            />
          ) : null}

          {panelState === "missing-gws" ? (
            <PanelStateCard
              action={
                <Button
                  className="w-full justify-center"
                  disabled={isBusy}
                  onClick={() => void installGws()}
                >
                  {isBusy ? "Installing..." : "Install required tools"}
                </Button>
              }
              body="GooBar is setting up the Google CLI it needs for sign-in. You do not need to install anything manually."
              icon={<Sparkles className="size-5 text-[var(--color-accent)]" />}
              title="Preparing Google tools"
            >
              <Progress className="mt-4" value={isBusy ? 66 : 8} />
            </PanelStateCard>
          ) : null}

          {panelState === "ready-to-connect" ? (
            <ConnectReadyCard
              isBusy={isBusy}
              oauthConfigurationHint={bootstrapState.oauthConfigurationHint}
              showConfigurationWarning={showConfigurationWarning}
              onConnect={() => void connectAccount()}
            />
          ) : null}

          {panelState === "waiting-browser-auth" ? (
            <PanelStateCard
              body="Google sign-in will open in your browser. When it finishes, GooBar will load your connected accounts."
              icon={<Spinner />}
              title="Continue in your browser"
            >
              <Progress className="mt-4" value={72} />
            </PanelStateCard>
          ) : null}

          {panelState === "accounts-loaded" ? (
            <AccountSelectionList
              accounts={bootstrapState.accounts}
              canContinue={canContinue}
              isBusy={isBusy}
              onContinue={finishOnboarding}
              onConnectAnotherAccount={connectAccount}
              onDisconnectAccount={removeAccount}
              onSetDefault={chooseDefaultAccount}
              onToggleAccount={toggleAccount}
            />
          ) : null}

          {panelState === "connected-home" ? (
            <ConnectedReadyCard
              accounts={bootstrapState.accounts}
              isBusy={isBusy}
              onRefreshAccounts={reloadAccounts}
            />
          ) : null}

          {panelState === "error" ? (
            <PanelStateCard
              action={
                <Button
                  className="w-full justify-center"
                  disabled={isBusy}
                  onClick={() =>
                    showConfigurationWarning
                      ? returnToCurrentStep()
                      : void retryLastAction()
                  }
                >
                  {showConfigurationWarning ? "Back to setup" : "Try again"}
                </Button>
              }
              body={
                errorMessage ??
                "GooBar could not finish the Google connection. You can retry without losing the rest of the setup."
              }
              icon={<AlertCircle className="size-5 text-[var(--color-danger)]" />}
              title="Connection not completed"
            />
          ) : null}
        </motion.div>
      </AnimatePresence>
    </PanelShell>
  );
}
