use std::fs;
use std::io::Cursor;
use std::os::unix::fs::PermissionsExt;
use std::path::PathBuf;
use std::process::Command;

use flate2::read::GzDecoder;
use reqwest::blocking::get;
use sha2::{Digest, Sha256};
use tauri::AppHandle;

use crate::shared::app_paths::{app_data_dir, gws_binary_path};

use super::types::GwsRelease;

const APPLE_SILICON_RELEASE: GwsRelease = GwsRelease {
    version: "0.7.0",
    checksum: "92079108bed9b197fbcb7a29c126c0459d5d1beb3e9ed277d940398d14317b61",
    tarball_url: "https://github.com/googleworkspace/cli/releases/download/v0.7.0/gws-aarch64-apple-darwin.tar.gz",
};

const INTEL_MAC_RELEASE: GwsRelease = GwsRelease {
    version: "0.7.0",
    checksum: "7275e55dfbf7e22a8784a951a7479523f19e4619c94f61e086249487bd020fc2",
    tarball_url: "https://github.com/googleworkspace/cli/releases/download/v0.7.0/gws-x86_64-apple-darwin.tar.gz",
};

/// Returns the pinned gws release GooBar should install on the current macOS architecture.
pub fn pinned_release() -> Result<GwsRelease, String> {
    match std::env::consts::ARCH {
        "aarch64" => Ok(APPLE_SILICON_RELEASE.clone()),
        "x86_64" => Ok(INTEL_MAC_RELEASE.clone()),
        other => Err(format!("Unsupported macOS architecture for gws install: {other}")),
    }
}

/// Reads the version string from the managed gws binary when it already exists.
pub fn installed_version(app_handle: &AppHandle) -> Result<Option<String>, String> {
    let binary_path = gws_binary_path(app_handle)?;
    if !binary_path.exists() {
        return Ok(None);
    }

    let output = Command::new(&binary_path)
        .arg("--version")
        .output()
        .map_err(|error| format!("Failed to read gws version: {error}"))?;

    if !output.status.success() {
        return Ok(None);
    }

    let version_line = String::from_utf8_lossy(&output.stdout)
        .lines()
        .next()
        .unwrap_or_default()
        .trim()
        .to_string();

    Ok(version_line.strip_prefix("gws ").map(ToOwned::to_owned))
}

/// Ensures GooBar's managed gws binary exists and matches the pinned release checksum.
pub fn ensure_installed(app_handle: &AppHandle) -> Result<String, String> {
    let release = pinned_release()?;

    if let Some(version) = installed_version(app_handle)? {
        if version == release.version {
            return Ok(version);
        }
    }

    let response = get(release.tarball_url)
        .map_err(|error| format!("Failed to download gws release: {error}"))?;
    let bytes = response
        .bytes()
        .map_err(|error| format!("Failed to read gws release bytes: {error}"))?;

    let checksum = format!("{:x}", Sha256::digest(&bytes));
    if checksum != release.checksum {
        return Err("Downloaded gws release failed checksum verification.".to_string());
    }

    let temp_root = app_data_dir(app_handle)?.join("tmp-gws-install");
    if temp_root.exists() {
        fs::remove_dir_all(&temp_root)
            .map_err(|error| format!("Failed to clear previous gws temp directory: {error}"))?;
    }
    fs::create_dir_all(&temp_root)
        .map_err(|error| format!("Failed to create gws temp directory: {error}"))?;

    let archive = GzDecoder::new(Cursor::new(bytes));
    let mut tar_archive = tar::Archive::new(archive);
    tar_archive
        .unpack(&temp_root)
        .map_err(|error| format!("Failed to extract gws archive: {error}"))?;

    let extracted_binary = find_extracted_binary(&temp_root)?;
    let final_binary_path = gws_binary_path(app_handle)?;

    fs::copy(&extracted_binary, &final_binary_path)
        .map_err(|error| format!("Failed to move gws binary into place: {error}"))?;

    let permissions = fs::Permissions::from_mode(0o755);
    fs::set_permissions(&final_binary_path, permissions)
        .map_err(|error| format!("Failed to set gws binary permissions: {error}"))?;

    Ok(release.version.to_string())
}

fn find_extracted_binary(temp_root: &PathBuf) -> Result<PathBuf, String> {
    let entries = fs::read_dir(temp_root)
        .map_err(|error| format!("Failed to inspect extracted gws directory: {error}"))?;

    for entry in entries.flatten() {
        let binary_path = entry.path().join("gws");
        if binary_path.exists() {
            return Ok(binary_path);
        }
    }

    Err("Extracted gws archive did not contain the expected binary.".to_string())
}
