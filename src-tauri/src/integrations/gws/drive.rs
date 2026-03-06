use serde_json::json;
use tauri::AppHandle;

use super::command_runner::run_json;
use super::types::{GwsDriveFile, GwsDriveFilesListOutput};

const DRIVE_FIELDS: &str = "files(id,name,mimeType,modifiedTime,webViewLink,shared,starred,owners(displayName,emailAddress))";
const DRIVE_PAGE_SIZE: u8 = 12;

/// Lists recent or searched Drive files for GooBar's currently authenticated gws account.
pub fn list_files(
    app_handle: &AppHandle,
    _account: &str,
    query: Option<&str>,
) -> Result<Vec<GwsDriveFile>, String> {
    let params = json!({
        "fields": DRIVE_FIELDS,
        "orderBy": "modifiedTime desc",
        "pageSize": DRIVE_PAGE_SIZE,
        "q": build_drive_query(query),
    });
    let params_json = params.to_string();
    let response = run_json::<GwsDriveFilesListOutput>(
        app_handle,
        &[
            "drive",
            "files",
            "list",
            "--params",
            &params_json,
        ],
    )?;

    Ok(response.files)
}

/// Builds the Drive API query GooBar uses for recent files and name-based search.
fn build_drive_query(search: Option<&str>) -> String {
    let Some(search) = search.map(str::trim).filter(|value| !value.is_empty()) else {
        return "trashed = false".to_string();
    };

    format!(
        "trashed = false and name contains '{}'",
        escape_drive_query(search)
    )
}

/// Escapes a Drive query fragment so user-entered search text stays syntactically valid.
fn escape_drive_query(value: &str) -> String {
    value.replace('\\', "\\\\").replace('\'', "\\'")
}
