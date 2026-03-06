use tauri::AppHandle;

use log::{error, info};

use crate::domains::auth::preferences::{load_preferences, save_preferences};
use crate::domains::auth::types::{BootstrapState, ConnectResult, ConnectedAccount};
use crate::integrations::gws::{auth, command_runner, install};

fn list_connected_accounts(app_handle: &AppHandle) -> Result<Vec<ConnectedAccount>, String> {
    let preferences = load_preferences(app_handle)?;
    let account_output = auth::list_accounts(app_handle)?;

    let default_account = preferences
        .default_account
        .clone()
        .unwrap_or(account_output.default);

    let accounts = account_output
        .accounts
        .into_iter()
        .map(|email| ConnectedAccount {
            is_enabled: preferences.enabled_accounts.contains(&email),
            is_default: default_account == email,
            email,
        })
        .collect();

    Ok(accounts)
}

fn can_complete_onboarding(accounts: &[ConnectedAccount]) -> bool {
    accounts.iter().any(|account| account.is_enabled)
        && accounts.iter().any(|account| account.is_enabled && account.is_default)
}

/// Returns GooBar's current gws/auth bootstrap state for the onboarding panel.
#[tauri::command]
pub fn get_bootstrap_state(app_handle: AppHandle) -> Result<BootstrapState, String> {
    let (oauth_configured, oauth_configuration_hint) =
        command_runner::oauth_config_status(&app_handle)?;
    let gws_version = install::installed_version(&app_handle)?;

    let accounts = if gws_version.is_some() {
        list_connected_accounts(&app_handle)?
    } else {
        Vec::new()
    };

    Ok(BootstrapState {
        accounts,
        error_message: None,
        gws_status: if gws_version.is_some() { "ready" } else { "missing" },
        gws_version,
        onboarding_completed: load_preferences(&app_handle)?.onboarding_completed,
        oauth_configured,
        oauth_configuration_hint,
    })
}

/// Installs GooBar's pinned gws binary into the app-owned support directory when missing.
#[tauri::command]
pub fn ensure_gws_installed(app_handle: AppHandle) -> Result<BootstrapState, String> {
    install::ensure_installed(&app_handle)?;
    get_bootstrap_state(app_handle)
}

/// Starts browser OAuth and returns the connected-account view model after login.
#[tauri::command]
pub async fn connect_google_account(app_handle: AppHandle) -> Result<ConnectResult, String> {
    tauri::async_runtime::spawn_blocking(move || {
        info!("connect_google_account invoked.");
        install::ensure_installed(&app_handle)?;
        auth::login(&app_handle)?;

        let accounts = list_connected_accounts(&app_handle)?;
        info!("Google OAuth finished; connected account count={}", accounts.len());

        let onboarding_completed = load_preferences(&app_handle)?.onboarding_completed;

        Ok(ConnectResult {
            accounts,
            error_message: None,
            onboarding_completed,
        })
    })
    .await
    .map_err(|error| {
        error!("Google sign-in task join failed: {error}");
        format!("Google sign-in task failed: {error}")
    })?
}

/// Refreshes connected accounts without changing GooBar's enabled-account preferences.
#[tauri::command]
pub fn refresh_connected_accounts(app_handle: AppHandle) -> Result<ConnectResult, String> {
    Ok(ConnectResult {
        accounts: list_connected_accounts(&app_handle)?,
        error_message: None,
        onboarding_completed: load_preferences(&app_handle)?.onboarding_completed,
    })
}

/// Toggles whether one connected account should actively appear inside GooBar.
#[tauri::command]
pub fn set_account_enabled(
    app_handle: AppHandle,
    email: String,
    enabled: bool,
) -> Result<ConnectResult, String> {
    let mut preferences = load_preferences(&app_handle)?;

    if enabled && !preferences.enabled_accounts.contains(&email) {
        preferences.enabled_accounts.push(email.clone());
    }

    if !enabled {
        preferences.enabled_accounts.retain(|value| value != &email);
    }
    if preferences.enabled_accounts.is_empty() {
        preferences.onboarding_completed = false;
    }

    save_preferences(&app_handle, &preferences)?;

    Ok(ConnectResult {
        accounts: list_connected_accounts(&app_handle)?,
        error_message: None,
        onboarding_completed: preferences.onboarding_completed,
    })
}

/// Sets the default account inside both GooBar preferences and gws account selection.
#[tauri::command]
pub fn set_default_account(app_handle: AppHandle, email: String) -> Result<ConnectResult, String> {
    auth::set_default_account(&app_handle, &email)?;

    let mut preferences = load_preferences(&app_handle)?;
    preferences.default_account = Some(email);
    save_preferences(&app_handle, &preferences)?;

    Ok(ConnectResult {
        accounts: list_connected_accounts(&app_handle)?,
        error_message: None,
        onboarding_completed: preferences.onboarding_completed,
    })
}

/// Marks the auth-first onboarding flow complete once account selection is explicitly confirmed.
#[tauri::command]
pub fn complete_onboarding(app_handle: AppHandle) -> Result<ConnectResult, String> {
    let accounts = list_connected_accounts(&app_handle)?;
    if !can_complete_onboarding(&accounts) {
        return Err("Choose one enabled default account before continuing.".to_string());
    }

    let mut preferences = load_preferences(&app_handle)?;
    preferences.onboarding_completed = true;
    save_preferences(&app_handle, &preferences)?;

    Ok(ConnectResult {
        accounts,
        error_message: None,
        onboarding_completed: true,
    })
}

/// Disconnects one account from gws and removes GooBar's local preference state for it.
#[tauri::command]
pub fn disconnect_account(app_handle: AppHandle, email: String) -> Result<ConnectResult, String> {
    auth::logout_account(&app_handle, &email)?;

    let mut preferences = load_preferences(&app_handle)?;
    preferences.enabled_accounts.retain(|value| value != &email);
    if preferences.default_account.as_deref() == Some(email.as_str()) {
        preferences.default_account = None;
    }
    if preferences.enabled_accounts.is_empty() {
        preferences.onboarding_completed = false;
    }
    save_preferences(&app_handle, &preferences)?;

    Ok(ConnectResult {
        accounts: list_connected_accounts(&app_handle)?,
        error_message: None,
        onboarding_completed: preferences.onboarding_completed,
    })
}
