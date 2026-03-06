use serde::Deserialize;

#[derive(Clone)]
pub struct GwsRelease {
    pub version: &'static str,
    pub checksum: &'static str,
    pub tarball_url: &'static str,
}

#[derive(Deserialize)]
pub struct GwsAuthListOutput {
    pub accounts: Vec<String>,
    pub default: String,
}

#[derive(Deserialize)]
pub struct GwsAuthStatusOutput {
    pub token_valid: Option<bool>,
    pub user: Option<String>,
}

#[derive(Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GwsDriveFileOwner {
    pub display_name: Option<String>,
    pub email_address: Option<String>,
}

#[derive(Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GwsDriveFile {
    pub id: String,
    pub mime_type: String,
    pub modified_time: Option<String>,
    pub name: String,
    pub owners: Option<Vec<GwsDriveFileOwner>>,
    pub shared: Option<bool>,
    pub starred: Option<bool>,
    pub web_view_link: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GwsDriveFilesListOutput {
    pub files: Vec<GwsDriveFile>,
}
