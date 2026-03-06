use serde::Serialize;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DriveFileItem {
    pub account_email: String,
    pub id: String,
    pub is_shared: bool,
    pub is_starred: bool,
    pub mime_type: String,
    pub modified_time: Option<String>,
    pub name: String,
    pub owner_email: Option<String>,
    pub owner_name: Option<String>,
    pub web_view_link: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DriveHomeResult {
    pub files: Vec<DriveFileItem>,
    pub warnings: Vec<String>,
}
