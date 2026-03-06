use serde::Serialize;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ConnectedAccount {
    pub email: String,
    pub is_enabled: bool,
    pub is_default: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BootstrapState {
    pub gws_status: &'static str,
    pub gws_version: Option<String>,
    pub onboarding_completed: bool,
    pub oauth_configured: bool,
    pub oauth_configuration_hint: Option<String>,
    pub accounts: Vec<ConnectedAccount>,
    pub error_message: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ConnectResult {
    pub accounts: Vec<ConnectedAccount>,
    pub error_message: Option<String>,
    pub onboarding_completed: bool,
}
