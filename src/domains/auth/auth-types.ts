export type GwsStatus = "missing" | "ready" | "installing" | "error";

export interface ConnectedAccount {
  email: string;
  isEnabled: boolean;
  isDefault: boolean;
}

export interface BootstrapState {
  gwsStatus: GwsStatus;
  gwsVersion: string | null;
  onboardingCompleted: boolean;
  oauthConfigured: boolean;
  oauthConfigurationHint: string | null;
  accounts: ConnectedAccount[];
  errorMessage: string | null;
}

export interface ConnectResult {
  accounts: ConnectedAccount[];
  errorMessage: string | null;
  onboardingCompleted: boolean;
}
