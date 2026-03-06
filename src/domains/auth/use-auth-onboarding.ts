import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { BootstrapState, ConnectResult } from "@/domains/auth/auth-types";
import {
  completeOnboarding,
  connectGoogleAccount,
  disconnectAccount,
  ensureGwsInstalled,
  getBootstrapState,
  refreshConnectedAccounts,
  setAccountEnabled,
  setDefaultAccount,
} from "@/domains/auth/gws-auth-api";

type PanelState =
  | "loading"
  | "missing-gws"
  | "ready-to-connect"
  | "waiting-browser-auth"
  | "accounts-loaded"
  | "error"
  | "connected-home";

const EMPTY_BOOTSTRAP: BootstrapState = {
  gwsStatus: "missing",
  gwsVersion: null,
  onboardingCompleted: false,
  oauthConfigured: false,
  oauthConfigurationHint: null,
  accounts: [],
  errorMessage: null,
};

/**
 * Owns GooBar's first-run auth flow and keeps UI state aligned with Rust-backed auth state.
 */
export function useAuthOnboarding() {
  const [bootstrapState, setBootstrapState] =
    useState<BootstrapState>(EMPTY_BOOTSTRAP);
  const [panelState, setPanelState] = useState<PanelState>("loading");
  const [isBusy, setIsBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const retryActionRef = useRef<null | (() => Promise<void>)>(null);

  const syncState = useCallback((state: BootstrapState) => {
    setBootstrapState(state);
    setErrorMessage(state.errorMessage);

    if (
      state.onboardingCompleted &&
      state.accounts.some((account) => account.isEnabled)
    ) {
      setPanelState("connected-home");
      return;
    }

    if (state.accounts.length > 0) {
      setPanelState("accounts-loaded");
      return;
    }

    if (state.gwsStatus === "missing") {
      setPanelState("missing-gws");
      return;
    }

    if (state.errorMessage) {
      setPanelState("error");
      return;
    }

    setPanelState("ready-to-connect");
  }, []);

  const loadBootstrapState = useCallback(async () => {
    const state = await getBootstrapState();
    syncState(state);
  }, [syncState]);

  useEffect(() => {
    void loadBootstrapState();
  }, [loadBootstrapState]);

  const handleMutationResult = useCallback(
    (result: ConnectResult) => {
      setBootstrapState((current) => ({
        ...current,
        accounts: result.accounts,
        errorMessage: result.errorMessage,
        onboardingCompleted: result.onboardingCompleted,
      }));

      if (result.errorMessage) {
        setErrorMessage(result.errorMessage);
        setPanelState("error");
        return;
      }

      if (
        result.onboardingCompleted &&
        result.accounts.some((account) => account.isEnabled)
      ) {
        setPanelState("connected-home");
        return;
      }

      setPanelState("accounts-loaded");
    },
    [],
  );

  const withBusyState = useCallback(
    async (action: () => Promise<void>) => {
      setIsBusy(true);
      setErrorMessage(null);
      try {
        await action();
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Something went wrong.";
        setErrorMessage(message);
        setPanelState("error");
      } finally {
        setIsBusy(false);
      }
    },
    [],
  );

  const retryLastAction = useCallback(async () => {
    const retryAction = retryActionRef.current;
    if (retryAction) {
      await retryAction();
      return;
    }
    await loadBootstrapState();
  }, [loadBootstrapState]);

  const returnToCurrentStep = useCallback(() => {
    syncState({
      ...bootstrapState,
      errorMessage: null,
    });
  }, [bootstrapState, syncState]);

  const installGws = useCallback(async () => {
    retryActionRef.current = () => installGws();
    await withBusyState(async () => {
      setPanelState("missing-gws");
      const state = await ensureGwsInstalled();
      syncState(state);
    });
  }, [syncState, withBusyState]);

  const connectAccount = useCallback(async () => {
    retryActionRef.current = () => connectAccount();
    await withBusyState(async () => {
      setPanelState("waiting-browser-auth");
      const result = await connectGoogleAccount();
      handleMutationResult(result);
    });
  }, [handleMutationResult, syncState, withBusyState]);

  const reloadAccounts = useCallback(async () => {
    retryActionRef.current = () => reloadAccounts();
    await withBusyState(async () => {
      const result = await refreshConnectedAccounts();
      handleMutationResult(result);
    });
  }, [handleMutationResult, withBusyState]);

  const toggleAccount = useCallback(
    async (email: string, enabled: boolean) => {
      await withBusyState(async () => {
        const result = await setAccountEnabled(email, enabled);
        handleMutationResult(result);
      });
    },
    [handleMutationResult, withBusyState],
  );

  const chooseDefaultAccount = useCallback(
    async (email: string) => {
      await withBusyState(async () => {
        const result = await setDefaultAccount(email);
        handleMutationResult(result);
      });
    },
    [handleMutationResult, withBusyState],
  );

  const removeAccount = useCallback(
    async (email: string) => {
      retryActionRef.current = () => removeAccount(email);
      await withBusyState(async () => {
        const result = await disconnectAccount(email);
        handleMutationResult(result);
      });
    },
    [handleMutationResult, withBusyState],
  );

  const finishOnboarding = useCallback(async () => {
    retryActionRef.current = () => finishOnboarding();
    await withBusyState(async () => {
      const result = await completeOnboarding();
      handleMutationResult(result);
    });
  }, [handleMutationResult, withBusyState]);

  const connectedCount = useMemo(
    () => bootstrapState.accounts.length,
    [bootstrapState.accounts],
  );

  return {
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
  };
}
