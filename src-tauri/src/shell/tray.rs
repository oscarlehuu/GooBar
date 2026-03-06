use tauri::image::Image;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::AppHandle;
use tauri_nspanel::ManagerExt;

use crate::shell::panel::{get_or_init_panel, show_panel};
use crate::shell::panel_geometry::{position_panel_at_tray_icon, position_panel_near_cursor};

const TRAY_ICON_BYTES: &[u8] =
    include_bytes!(concat!(env!("CARGO_MANIFEST_DIR"), "/icons/tray-icon-template.png"));

/// Creates GooBar's menu bar icon and anchors the panel shell to tray clicks.
pub fn create(app_handle: &AppHandle) -> tauri::Result<()> {
    let icon = Image::from_bytes(TRAY_ICON_BYTES)?;

    let open = MenuItem::with_id(app_handle, "open", "Open GooBar", true, None::<&str>)?;
    let separator = PredefinedMenuItem::separator(app_handle)?;
    let quit = MenuItem::with_id(app_handle, "quit", "Quit GooBar", true, None::<&str>)?;
    let menu = Menu::with_items(app_handle, &[&open, &separator, &quit])?;

    TrayIconBuilder::with_id("goobar-tray")
        .icon(icon)
        .icon_as_template(true)
        .tooltip("GooBar")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app_handle, event| match event.id.as_ref() {
            "open" => {
                show_panel(app_handle);
                position_panel_near_cursor(app_handle);
            }
            "quit" => app_handle.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            let app_handle = tray.app_handle();

            if let TrayIconEvent::Click {
                button,
                button_state, rect, ..
            } = event
            {
                if button == MouseButton::Left && button_state == MouseButtonState::Up {
                    let Some(panel) = get_or_init_panel!(app_handle) else {
                        return;
                    };

                    if panel.is_visible() {
                        panel.hide();
                        return;
                    }

                    show_panel(app_handle);
                    position_panel_at_tray_icon(app_handle, rect.position, rect.size);
                }
            }
        })
        .build(app_handle)?;

    Ok(())
}
