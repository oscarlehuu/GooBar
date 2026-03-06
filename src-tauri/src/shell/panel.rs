use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant};

use tauri::{AppHandle, Manager};
use tauri_nspanel::{
    tauri_panel, CollectionBehavior, ManagerExt, PanelLevel, StyleMask, WebviewWindowExt,
};

const PANEL_RESIGN_HIDE_GRACE: Duration = Duration::from_millis(200);

#[derive(Default)]
struct PanelVisibilityState {
    opened_at: Option<Instant>,
    suspend_hide_until: Option<Instant>,
}

macro_rules! get_or_init_panel {
    ($app_handle:expr) => {
        match $app_handle.get_webview_panel("main") {
            Ok(panel) => Some(panel),
            Err(_) => {
                if crate::shell::panel::init($app_handle).is_ok() {
                    $app_handle.get_webview_panel("main").ok()
                } else {
                    None
                }
            }
        }
    };
}

pub(crate) use get_or_init_panel;

/// Stores the last tray-driven open time so focus-loss hiding ignores the opening click.
fn panel_visibility_state() -> &'static Mutex<PanelVisibilityState> {
    static PANEL_VISIBILITY_STATE: OnceLock<Mutex<PanelVisibilityState>> = OnceLock::new();
    PANEL_VISIBILITY_STATE.get_or_init(|| Mutex::new(PanelVisibilityState::default()))
}

/// Records a panel open request before the native shell tries to make the panel key.
fn note_panel_open_request() {
    if let Ok(mut state) = panel_visibility_state().lock() {
        state.opened_at = Some(Instant::now());
    }
}

/// Keeps the panel visible long enough for native pickers or browser handoffs to finish.
fn suspend_panel_auto_hide_for(duration: Duration) {
    if let Ok(mut state) = panel_visibility_state().lock() {
        state.suspend_hide_until = Some(Instant::now() + duration);
    }
}

/// Decides whether a focus-loss event should actually hide the panel.
fn should_hide_after_focus_loss() -> bool {
    let Ok(mut state) = panel_visibility_state().lock() else {
        return true;
    };
    let now = Instant::now();

    if let Some(until) = state.suspend_hide_until {
        if now < until {
            return false;
        }

        state.suspend_hide_until = None;
    }

    match state.opened_at {
        Some(instant) if now.duration_since(instant) < PANEL_RESIGN_HIDE_GRACE => false,
        _ => {
            state.opened_at = None;
            true
        }
    }
}

/// Temporarily disables auto-hide so native file pickers do not dismiss the panel mid-flow.
#[tauri::command]
pub fn suspend_panel_auto_hide(duration_ms: u64) {
    suspend_panel_auto_hide_for(Duration::from_millis(duration_ms));
}

tauri_panel! {
    panel!(GooBarPanel {
        config: {
            can_become_key_window: true,
            can_become_main_window: false,
            becomes_key_only_if_needed: true,
            hides_on_deactivate: false,
            works_when_modal: true,
            is_floating_panel: true
        }
    })

    panel_event!(GooBarPanelEventHandler {
        window_did_resign_key(notification: &NSNotification) -> ()
    })
}

/// Converts GooBar's main webview window into a macOS panel and hides it on focus loss.
pub fn init(app_handle: &AppHandle) -> tauri::Result<()> {
    if app_handle.get_webview_panel("main").is_ok() {
        return Ok(());
    }

    let window = app_handle.get_webview_window("main").unwrap();
    let panel = window.to_panel::<GooBarPanel>()?;

    panel.set_has_shadow(false);
    panel.set_opaque(false);
    panel.set_becomes_key_only_if_needed(true);
    panel.set_hides_on_deactivate(false);
    panel.set_level(PanelLevel::MainMenu.value() + 1);
    panel.set_collection_behavior(
        CollectionBehavior::new()
            .move_to_active_space()
            .full_screen_auxiliary()
            .value(),
    );
    panel.set_works_when_modal(true);
    panel.set_style_mask(StyleMask::empty().nonactivating_panel().value());

    let event_handler = GooBarPanelEventHandler::new();
    let handle = app_handle.clone();

    event_handler.window_did_resign_key(move |_notification| {
        if !should_hide_after_focus_loss() {
            return;
        }

        if let Ok(panel) = handle.get_webview_panel("main") {
            panel.hide();
        }
    });

    panel.set_event_handler(Some(event_handler.as_ref()));
    Ok(())
}

/// Shows GooBar's panel and marks the open request so the tray click does not immediately hide it.
pub fn show_panel(app_handle: &AppHandle) {
    if let Some(panel) = get_or_init_panel!(app_handle) {
        note_panel_open_request();

        if let Some(window) = app_handle.get_webview_window("main") {
            let _ = window.show();
        }

        panel.show_and_make_key();
    }
}
