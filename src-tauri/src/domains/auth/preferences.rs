use std::fs;

use serde::{Deserialize, Serialize};
use tauri::AppHandle;

use crate::shared::app_paths::account_preferences_path;

#[derive(Default, Deserialize, Serialize)]
pub struct AccountPreferences {
    pub default_account: Option<String>,
    pub enabled_accounts: Vec<String>,
    pub onboarding_completed: bool,
}

/// Loads GooBar's local account enablement preferences from disk.
pub fn load_preferences(app_handle: &AppHandle) -> Result<AccountPreferences, String> {
    let preferences_path = account_preferences_path(app_handle)?;
    if !preferences_path.exists() {
        return Ok(AccountPreferences::default());
    }

    let contents = fs::read_to_string(&preferences_path)
        .map_err(|error| format!("Failed to read account preferences: {error}"))?;

    serde_json::from_str(&contents)
        .map_err(|error| format!("Failed to parse account preferences: {error}"))
}

/// Persists GooBar's enabled-account and default-account preferences to disk.
pub fn save_preferences(
    app_handle: &AppHandle,
    preferences: &AccountPreferences,
) -> Result<(), String> {
    let preferences_path = account_preferences_path(app_handle)?;
    let contents = serde_json::to_string_pretty(preferences)
        .map_err(|error| format!("Failed to serialize account preferences: {error}"))?;

    fs::write(&preferences_path, contents)
        .map_err(|error| format!("Failed to write account preferences: {error}"))
}
