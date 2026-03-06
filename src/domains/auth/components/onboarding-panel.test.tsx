import { createRef } from "react";

import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { OnboardingPanel } from "@/domains/auth/components/onboarding-panel";

const useAuthOnboardingMock = vi.fn();

vi.mock("@/domains/auth/use-auth-onboarding", () => ({
  useAuthOnboarding: () => useAuthOnboardingMock(),
}));

vi.mock("@/domains/auth/components/connected-ready-card", () => ({
  ConnectedReadyCard: () => <div>Connected ready mock</div>,
}));

describe("OnboardingPanel", () => {
  beforeEach(() => {
    useAuthOnboardingMock.mockReset();
  });

  it("keeps Connect Google account as the primary CTA when OAuth setup is missing", () => {
    useAuthOnboardingMock.mockReturnValue(
      createAuthOnboardingState({
        bootstrapState: {
          accounts: [],
          errorMessage: null,
          gwsStatus: "ready",
          gwsVersion: "0.6.3",
          oauthConfigurationHint:
            "This GooBar build is missing its bundled Google OAuth configuration, so browser sign-in cannot start yet.",
          oauthConfigured: false,
          onboardingCompleted: false,
        },
      }),
    );

    renderOnboardingPanel();

    expect(
      screen.getByRole("heading", { name: /connect your google workspace/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /connect google account/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/browser sign-in cannot open until the bundled config is available/i),
    ).toBeInTheDocument();
  });

  it("hides the OAuth import helper once the build is already configured", () => {
    useAuthOnboardingMock.mockReturnValue(createAuthOnboardingState());

    renderOnboardingPanel();

    expect(
      screen.getByRole("button", { name: /connect google account/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/browser sign-in cannot open until the bundled config is available/i),
    ).not.toBeInTheDocument();
  });

  it("renders the ready state after onboarding completes", () => {
    useAuthOnboardingMock.mockReturnValue(
      createAuthOnboardingState({
        bootstrapState: {
          accounts: [
            {
              email: "primary@example.com",
              isDefault: true,
              isEnabled: true,
            },
          ],
          errorMessage: null,
          gwsStatus: "ready",
          gwsVersion: "0.6.3",
          oauthConfigurationHint: null,
          oauthConfigured: true,
          onboardingCompleted: true,
        },
        connectedCount: 1,
        panelState: "connected-home",
      }),
    );

    renderOnboardingPanel();

    expect(screen.getByText("Connected ready mock")).toBeInTheDocument();
    expect(screen.getByText("Ready")).toBeInTheDocument();
  });
});

/**
 * Renders the onboarding surface with stable shell props for unit tests.
 */
function renderOnboardingPanel() {
  render(
    <OnboardingPanel
      anchorX={120}
      isHeightClamped={false}
      panelHeight={520}
      panelRef={createRef<HTMLDivElement>()}
      suspendPanelAutoHide={vi.fn().mockResolvedValue(undefined)}
    />,
  );
}

/**
 * Returns the smallest mocked auth onboarding shape the panel needs for rendering tests.
 */
function createAuthOnboardingState(overrides?: Record<string, unknown>) {
  return {
    bootstrapState: {
      accounts: [],
      errorMessage: null,
      gwsStatus: "ready",
      gwsVersion: "0.6.3",
      oauthConfigurationHint: null,
      oauthConfigured: true,
      onboardingCompleted: false,
    },
    connectedCount: 0,
    errorMessage: null,
    isBusy: false,
    panelState: "ready-to-connect",
    chooseDefaultAccount: vi.fn(),
    connectAccount: vi.fn().mockResolvedValue(undefined),
    finishOnboarding: vi.fn().mockResolvedValue(undefined),
    installGws: vi.fn().mockResolvedValue(undefined),
    reloadAccounts: vi.fn().mockResolvedValue(undefined),
    removeAccount: vi.fn().mockResolvedValue(undefined),
    returnToCurrentStep: vi.fn(),
    retryLastAction: vi.fn().mockResolvedValue(undefined),
    toggleAccount: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}
