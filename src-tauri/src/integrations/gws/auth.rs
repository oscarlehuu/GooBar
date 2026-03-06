use tauri::AppHandle;

use log::info;

use super::command_runner::{oauth_config_status, run_browser_auth_command, run_command, run_json};
use super::types::{GwsAuthListOutput, GwsAuthStatusOutput};

const AUTH_SCOPES: &str = "https://www.googleapis.com/auth/gmail.modify,https://www.googleapis.com/auth/gmail.send,https://www.googleapis.com/auth/calendar.events,https://www.googleapis.com/auth/drive.metadata.readonly";

/// Lists all accounts currently registered in GooBar's app-owned gws config directory.
pub fn list_accounts(app_handle: &AppHandle) -> Result<GwsAuthListOutput, String> {
    let status = run_json::<GwsAuthStatusOutput>(app_handle, &["auth", "status"])?;
    let user = status.user.unwrap_or_default();
    let token_valid = status.token_valid.unwrap_or(false);

    if !token_valid || user.is_empty() {
        return Ok(GwsAuthListOutput {
            accounts: Vec::new(),
            default: String::new(),
        });
    }

    Ok(GwsAuthListOutput {
        accounts: vec![user.clone()],
        default: user,
    })
}

/// Starts browser-based OAuth for GooBar's pinned Gmail, Calendar, and Drive scopes.
pub fn login(app_handle: &AppHandle) -> Result<(), String> {
    let (configured, hint) = oauth_config_status(app_handle)?;
    if !configured {
        return Err(hint.unwrap_or_else(|| {
            "Google OAuth client is not configured in this GooBar build.".to_string()
        }));
    }

    info!("Starting GooBar Google OAuth login.");

    run_browser_auth_command(app_handle, &["auth", "login", "--scopes", AUTH_SCOPES])
        .map(|_| ())
}

/// Updates the default Google account inside GooBar's app-owned gws config directory.
pub fn set_default_account(app_handle: &AppHandle, email: &str) -> Result<(), String> {
    let status = run_json::<GwsAuthStatusOutput>(app_handle, &["auth", "status"])?;
    if status.token_valid.unwrap_or(false) && status.user.as_deref() == Some(email) {
        return Ok(());
    }

    Err("The selected account is not the one currently authenticated in gws.".to_string())
}

/// Removes one account's credentials from GooBar's app-owned gws config directory.
pub fn logout_account(app_handle: &AppHandle, _email: &str) -> Result<(), String> {
    run_command(app_handle, &["auth", "logout"]).map(|_| ())
}
