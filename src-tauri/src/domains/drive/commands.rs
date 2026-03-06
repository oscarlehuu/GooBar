use std::collections::HashSet;

use tauri::AppHandle;

use crate::domains::auth::preferences::load_preferences;
use crate::domains::drive::types::{DriveFileItem, DriveHomeResult};
use crate::integrations::gws::auth;
use crate::integrations::gws::drive;
use crate::integrations::gws::types::GwsDriveFile;

/// Loads recent or searched Drive files for every GooBar-enabled account.
#[tauri::command]
pub fn get_drive_home(
    app_handle: AppHandle,
    query: Option<String>,
) -> Result<DriveHomeResult, String> {
    let enabled_accounts = enabled_account_emails(&app_handle)?;
    let trimmed_query = query.as_deref().map(str::trim).filter(|value| !value.is_empty());

    if enabled_accounts.is_empty() {
        return Ok(DriveHomeResult {
            files: Vec::new(),
            warnings: Vec::new(),
        });
    }

    let mut files = Vec::new();
    let mut warnings = Vec::new();

    for account in enabled_accounts {
        match drive::list_files(&app_handle, &account, trimmed_query) {
            Ok(account_files) => files.extend(
                account_files
                    .into_iter()
                    .map(|file| map_drive_file(file, account.clone())),
            ),
            Err(error) => warnings.push(format!(
                "Could not load Drive for {}: {error}",
                redact_email(&account)
            )),
        }
    }

    files.sort_by(|left, right| {
        right
            .modified_time
            .cmp(&left.modified_time)
            .then_with(|| left.name.cmp(&right.name))
    });
    files.truncate(12);

    Ok(DriveHomeResult { files, warnings })
}

/// Filters GooBar preferences down to accounts that are still registered in gws.
fn enabled_account_emails(app_handle: &AppHandle) -> Result<Vec<String>, String> {
    let preferences = load_preferences(app_handle)?;
    let connected_accounts = auth::list_accounts(app_handle)?;
    let connected_emails = connected_accounts
        .accounts
        .into_iter()
        .collect::<HashSet<_>>();

    Ok(preferences
        .enabled_accounts
        .into_iter()
        .filter(|email| connected_emails.contains(email))
        .collect())
}

/// Redacts account emails before surfacing cross-account Drive warnings.
fn redact_email(email: &str) -> String {
    match email.split_once('@') {
        Some((local_part, domain)) => {
            let prefix = local_part.chars().next().unwrap_or('*');
            format!("{prefix}***@{domain}")
        }
        None => "***".to_string(),
    }
}

/// Maps one gws Drive file into the JSON shape the React panel expects.
fn map_drive_file(file: GwsDriveFile, account_email: String) -> DriveFileItem {
    let owner = file.owners.as_ref().and_then(|owners| owners.first());

    DriveFileItem {
        account_email,
        id: file.id,
        is_shared: file.shared.unwrap_or(false),
        is_starred: file.starred.unwrap_or(false),
        mime_type: file.mime_type,
        modified_time: file.modified_time,
        name: file.name,
        owner_email: owner.and_then(|owner| owner.email_address.clone()),
        owner_name: owner.and_then(|owner| owner.display_name.clone()),
        web_view_link: file.web_view_link,
    }
}
