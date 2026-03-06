use std::fs;
use std::path::PathBuf;

use tauri::{AppHandle, Manager};

/// Returns GooBar's app data directory and creates it when missing.
pub fn app_data_dir(app_handle: &AppHandle) -> Result<PathBuf, String> {
    let app_dir = app_handle
        .path()
        .app_data_dir()
        .map_err(|error| format!("Failed to resolve GooBar app data directory: {error}"))?;

    fs::create_dir_all(&app_dir)
        .map_err(|error| format!("Failed to create GooBar app data directory: {error}"))?;

    Ok(app_dir)
}

/// Returns the app-owned directory where GooBar stores the managed gws binary.
pub fn gws_bin_dir(app_handle: &AppHandle) -> Result<PathBuf, String> {
    let bin_dir = app_data_dir(app_handle)?.join("bin");

    fs::create_dir_all(&bin_dir)
        .map_err(|error| format!("Failed to create GooBar bin directory: {error}"))?;

    Ok(bin_dir)
}

/// Returns the absolute path to GooBar's managed gws executable.
pub fn gws_binary_path(app_handle: &AppHandle) -> Result<PathBuf, String> {
    Ok(gws_bin_dir(app_handle)?.join("gws"))
}

/// Returns the app-owned config directory passed to GOOGLE_WORKSPACE_CLI_CONFIG_DIR.
pub fn gws_config_dir(app_handle: &AppHandle) -> Result<PathBuf, String> {
    let config_dir = app_data_dir(app_handle)?.join("gws");

    fs::create_dir_all(&config_dir)
        .map_err(|error| format!("Failed to create GooBar gws config directory: {error}"))?;

    Ok(config_dir)
}

/// Returns the JSON file GooBar uses for enabled-account preferences.
pub fn account_preferences_path(app_handle: &AppHandle) -> Result<PathBuf, String> {
    Ok(app_data_dir(app_handle)?.join("account-preferences.json"))
}

/// Returns GooBar's app-owned OAuth client config file path.
pub fn oauth_client_config_path(app_handle: &AppHandle) -> Result<PathBuf, String> {
    Ok(app_data_dir(app_handle)?.join("oauth-client.json"))
}
