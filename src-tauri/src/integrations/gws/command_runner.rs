use std::fs;
use std::io::{BufRead, BufReader};
use std::process::{Command, Stdio};
use std::sync::{Arc, Mutex};
use std::thread;

use log::{error, info};
use serde::Deserialize;
use serde::de::DeserializeOwned;
use serde_json::Value;
use tauri::AppHandle;

use crate::shared::app_paths::{gws_binary_path, gws_config_dir, oauth_client_config_path};

#[derive(Clone, Deserialize)]
struct GoogleClientSecret {
    client_id: String,
    client_secret: String,
}

/// Returns the Google client id/secret pair from runtime env, bundled build config, or legacy stored config.
fn resolve_oauth_client(app_handle: &AppHandle) -> Result<Option<GoogleClientSecret>, String> {
    let runtime_client_id = std::env::var("GOOBAR_GOOGLE_CLIENT_ID")
        .or_else(|_| std::env::var("GOOGLE_WORKSPACE_CLI_CLIENT_ID"))
        .ok();
    let runtime_client_secret = std::env::var("GOOBAR_GOOGLE_CLIENT_SECRET")
        .or_else(|_| std::env::var("GOOGLE_WORKSPACE_CLI_CLIENT_SECRET"))
        .ok();

    if let (Some(client_id), Some(client_secret)) = (runtime_client_id, runtime_client_secret) {
        return Ok(Some(GoogleClientSecret {
            client_id,
            client_secret,
        }));
    }

    if let (Some(client_id), Some(client_secret)) = (
        option_env!("GOOBAR_BUNDLED_GOOGLE_CLIENT_ID"),
        option_env!("GOOBAR_BUNDLED_GOOGLE_CLIENT_SECRET"),
    ) {
        return Ok(Some(GoogleClientSecret {
            client_id: client_id.to_string(),
            client_secret: client_secret.to_string(),
        }));
    }

    load_stored_oauth_client(app_handle)
}

/// Returns whether GooBar currently has everything needed to start browser OAuth through gws.
pub fn oauth_config_status(app_handle: &AppHandle) -> Result<(bool, Option<String>), String> {
    let config_dir = gws_config_dir(app_handle)?;
    let has_client_secret_file = config_dir.join("client_secret.json").exists();

    if has_client_secret_file || resolve_oauth_client(app_handle)?.is_some() {
        return Ok((true, None));
    }

    Ok((
        false,
        Some(
            "This GooBar build is missing its bundled Google OAuth configuration, so browser sign-in cannot start yet."
                .to_string(),
        ),
    ))
}

/// Builds a gws command that always uses GooBar's managed config directory and bundled OAuth credentials.
fn build_command(app_handle: &AppHandle, args: &[&str]) -> Result<Command, String> {
    let binary_path = gws_binary_path(app_handle)?;

    if !binary_path.exists() {
        return Err("GooBar has not installed gws yet.".to_string());
    }

    let mut command = Command::new(binary_path);
    command.args(args);
    command.env("GOOGLE_WORKSPACE_CLI_CONFIG_DIR", gws_config_dir(app_handle)?);

    if let Some(resolved_client) = resolve_oauth_client(app_handle)? {
        command.env("GOOGLE_WORKSPACE_CLI_CLIENT_ID", resolved_client.client_id);
        command.env(
            "GOOGLE_WORKSPACE_CLI_CLIENT_SECRET",
            resolved_client.client_secret,
        );
    }

    Ok(command)
}

/// Builds a pseudo-terminal wrapped gws command so auth output flushes immediately.
fn build_browser_auth_command(app_handle: &AppHandle, args: &[&str]) -> Result<Command, String> {
    let binary_path = gws_binary_path(app_handle)?;

    if !binary_path.exists() {
        return Err("GooBar has not installed gws yet.".to_string());
    }

    let mut command = Command::new("/usr/bin/script");
    command.arg("-q");
    command.arg("/dev/null");
    command.arg(binary_path);
    command.args(args);
    command.env("GOOGLE_WORKSPACE_CLI_CONFIG_DIR", gws_config_dir(app_handle)?);

    if let Some(resolved_client) = resolve_oauth_client(app_handle)? {
        command.env("GOOGLE_WORKSPACE_CLI_CLIENT_ID", resolved_client.client_id);
        command.env(
            "GOOGLE_WORKSPACE_CLI_CLIENT_SECRET",
            resolved_client.client_secret,
        );
    }

    Ok(command)
}

/// Executes GooBar's managed gws binary with the app-owned config directory and optional OAuth env vars.
pub fn run_command(app_handle: &AppHandle, args: &[&str]) -> Result<String, String> {
    info!("Running gws command: {:?}", args);
    let mut command = build_command(app_handle, args)?;
    let output = command
        .output()
        .map_err(|error| format!("Failed to execute gws command: {error}"))?;

    let stdout = String::from_utf8_lossy(&output.stdout).trim().to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();

    info!(
        "gws command completed: {:?}, success={}, stdout_len={}, stderr_len={}",
        args,
        output.status.success(),
        stdout.len(),
        stderr.len()
    );

    if output.status.success() {
        return Ok(stdout);
    }

    Err(parse_error_message(&stdout, &stderr))
}

/// Executes GooBar's browser-auth flow, opening the Google consent URL as soon as gws prints it.
pub fn run_browser_auth_command(app_handle: &AppHandle, args: &[&str]) -> Result<String, String> {
    info!("Starting gws browser auth command: {:?}", args);
    let mut command = build_browser_auth_command(app_handle, args)?;
    command.stdout(Stdio::piped()).stderr(Stdio::piped());

    let mut child = command
        .spawn()
        .map_err(|error| format!("Failed to start gws auth command: {error}"))?;

    let stdout = child
        .stdout
        .take()
        .ok_or_else(|| "Failed to capture gws auth output.".to_string())?;
    let stderr = child
        .stderr
        .take()
        .ok_or_else(|| "Failed to capture gws auth errors.".to_string())?;

    let browser_open_error = Arc::new(Mutex::new(None::<String>));
    let browser_open_error_for_stdout = Arc::clone(&browser_open_error);

    let stdout_handle = thread::spawn(move || -> Result<String, String> {
        let mut output = Vec::new();
        let mut browser_opened = false;

        for line_result in BufReader::new(stdout).lines() {
            let line = line_result
                .map_err(|error| format!("Failed to read gws auth output: {error}"))?;

            info!("gws auth stdout: {}", line);

            if !browser_opened {
                if let Some(url) = extract_auth_url(&line) {
                    browser_opened = true;
                    info!(
                        "Detected Google OAuth URL for redirect host: {}",
                        summarize_auth_url(&url)
                    );

                    if let Err(error) = open_browser(&url) {
                        error!("Failed to open Google sign-in browser: {error}");
                        if let Ok(mut slot) = browser_open_error_for_stdout.lock() {
                            *slot = Some(error);
                        }
                    } else {
                        info!("Opened browser for Google sign-in.");
                    }
                }
            }

            output.push(line);
        }

        Ok(output.join("\n"))
    });

    let stderr_handle = thread::spawn(move || -> Result<String, String> {
        let mut output = Vec::new();

        for line_result in BufReader::new(stderr).lines() {
            let line = line_result
                .map_err(|error| format!("Failed to read gws auth errors: {error}"))?;
            info!("gws auth stderr: {}", line);
            output.push(line);
        }

        Ok(output.join("\n"))
    });

    let status = child
        .wait()
        .map_err(|error| format!("Failed while waiting for gws auth to finish: {error}"))?;

    info!("gws browser auth process exited with success={}", status.success());

    let stdout = stdout_handle
        .join()
        .map_err(|_| "Failed to join gws auth output reader.".to_string())??;
    let stderr = stderr_handle
        .join()
        .map_err(|_| "Failed to join gws auth error reader.".to_string())??;

    if let Some(error) = browser_open_error
        .lock()
        .map_err(|_| "Failed to read browser-open status.".to_string())?
        .clone()
    {
        return Err(error);
    }

    if status.success() {
        return Ok(stdout.trim().to_string());
    }

    Err(parse_error_message(&stdout, &stderr))
}

fn load_stored_oauth_client(app_handle: &AppHandle) -> Result<Option<GoogleClientSecret>, String> {
    let config_path = oauth_client_config_path(app_handle)?;
    if !config_path.exists() {
        return Ok(None);
    }

    let contents = fs::read_to_string(&config_path)
        .map_err(|error| format!("Failed to read stored GooBar OAuth config: {error}"))?;
    let config = serde_json::from_str(&contents)
        .map_err(|error| format!("Failed to parse stored GooBar OAuth config: {error}"))?;

    Ok(Some(config))
}

/// Executes a gws command and deserializes JSON output into a typed model.
pub fn run_json<T: DeserializeOwned>(app_handle: &AppHandle, args: &[&str]) -> Result<T, String> {
    let stdout = run_command(app_handle, args)?;
    serde_json::from_str(&stdout)
        .map_err(|error| format!("Failed to parse gws JSON output: {error}"))
}

/// Extracts the Google OAuth URL from gws auth output once it becomes available.
fn extract_auth_url(line: &str) -> Option<String> {
    line.split_whitespace()
        .find(|token| token.starts_with("https://") || token.starts_with("http://"))
        .map(ToOwned::to_owned)
}

/// Redacts the OAuth URL down to callback host and scope count for safe local diagnostics.
fn summarize_auth_url(url: &str) -> String {
    let redirect_uri = url
        .split("redirect_uri=")
        .nth(1)
        .and_then(|value| value.split('&').next())
        .unwrap_or("unknown");
    let scope_count = url
        .split("scope=")
        .nth(1)
        .and_then(|value| value.split('&').next())
        .map(|value| value.matches("https%3A%2F%2F").count() + value.matches("https://").count())
        .unwrap_or(0);

    format!("redirect_uri={redirect_uri}, scope_count={scope_count}")
}

/// Opens the browser to the Google OAuth URL that gws is waiting on.
fn open_browser(url: &str) -> Result<(), String> {
    let status = Command::new("open")
        .arg(url)
        .status()
        .map_err(|error| format!("Failed to open browser for Google sign-in: {error}"))?;

    if status.success() {
        return Ok(());
    }

    Err("macOS could not open the Google sign-in page automatically.".to_string())
}

fn parse_error_message(stdout: &str, stderr: &str) -> String {
    for payload in [stdout, stderr] {
        if let Ok(value) = serde_json::from_str::<Value>(payload) {
            if let Some(message) = value
                .get("error")
                .and_then(|error| error.get("message"))
                .and_then(Value::as_str)
            {
                return message.to_string();
            }
        }
    }

    if !stderr.is_empty() {
        return stderr.to_string();
    }

    if !stdout.is_empty() {
        return stdout.to_string();
    }

    "gws returned an empty error response.".to_string()
}
