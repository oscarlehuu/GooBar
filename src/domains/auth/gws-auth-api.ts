import { invoke } from "@tauri-apps/api/core";

import type { BootstrapState, ConnectResult } from "@/domains/auth/auth-types";

/**
 * Loads GooBar's current auth bootstrap state from the Rust backend.
 */
export async function getBootstrapState() {
  return invoke<BootstrapState>("get_bootstrap_state");
}

/**
 * Ensures the app-managed gws binary is available before auth flows continue.
 */
export async function ensureGwsInstalled() {
  return invoke<BootstrapState>("ensure_gws_installed");
}

/**
 * Starts browser-based Google OAuth through the app-managed gws binary.
 */
export async function connectGoogleAccount() {
  return invoke<ConnectResult>("connect_google_account");
}

/**
 * Refreshes connected-account information after auth or recovery actions.
 */
export async function refreshConnectedAccounts() {
  return invoke<ConnectResult>("refresh_connected_accounts");
}

/**
 * Persists whether an already connected account should be active in GooBar.
 */
export async function setAccountEnabled(email: string, enabled: boolean) {
  return invoke<ConnectResult>("set_account_enabled", { email, enabled });
}

/**
 * Marks one connected account as GooBar's default account and updates gws.
 */
export async function setDefaultAccount(email: string) {
  return invoke<ConnectResult>("set_default_account", { email });
}

/**
 * Completes auth onboarding once account selection is confirmed.
 */
export async function completeOnboarding() {
  return invoke<ConnectResult>("complete_onboarding");
}

/**
 * Disconnects one account from GooBar and removes its credentials from gws.
 */
export async function disconnectAccount(email: string) {
  return invoke<ConnectResult>("disconnect_account", { email });
}
