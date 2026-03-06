mod domains;
mod integrations;
mod shared;
mod shell;

use domains::auth::commands::{
    complete_onboarding, connect_google_account, disconnect_account, ensure_gws_installed,
    get_bootstrap_state, refresh_connected_accounts, set_account_enabled, set_default_account,
};
use domains::drive::commands::get_drive_home;
use shell::panel::suspend_panel_auto_hide;
use shell::panel_geometry::sync_panel_frame;

/// Starts GooBar's native shell, tray icon, and Tauri command bridge.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::default().build())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_nspanel::init())
        .setup(|app| {
            #[cfg(target_os = "macos")]
            {
                app.handle().set_activation_policy(tauri::ActivationPolicy::Accessory)?;
                app.handle().set_dock_visibility(false)?;
            }
            shell::panel::init(app.handle())
                .map_err(|error| std::io::Error::other(format!("panel init failed: {error}")))?;
            shell::tray::create(app.handle())
                .map_err(|error| std::io::Error::other(format!("tray create failed: {error}")))?;
            shell::panel::show_panel(app.handle());
            shell::panel_geometry::position_panel_near_cursor(app.handle());
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_bootstrap_state,
            ensure_gws_installed,
            connect_google_account,
            refresh_connected_accounts,
            set_account_enabled,
            set_default_account,
            complete_onboarding,
            disconnect_account,
            get_drive_home,
            sync_panel_frame,
            suspend_panel_auto_hide
        ])
        .run(tauri::generate_context!())
        .expect("error while running GooBar");
}
