use std::sync::{Mutex, OnceLock};

use objc2_app_kit::NSEvent;
use serde::Serialize;
use tauri::{AppHandle, Emitter, LogicalPosition, LogicalSize, Manager, Monitor, Position, Size};

const CURSOR_VERTICAL_GAP: f64 = 16.0;
const BOTTOM_EDGE_INSET: f64 = 12.0;
const PANEL_MAX_HEIGHT: f64 = 720.0;
const PANEL_MAX_WIDTH: f64 = 468.0;
const PANEL_MIN_HEIGHT: f64 = 220.0;
const PANEL_MIN_WIDTH: f64 = 304.0;
const SIDE_EDGE_INSET: f64 = 12.0;
const TRAY_VERTICAL_GAP: f64 = 0.0;

const SHELL_ANCHOR_EVENT: &str = "shell-anchor-updated";

#[derive(Clone, Copy)]
enum PanelAnchorTarget {
    Cursor { x: f64, y: f64 },
    Tray { x: f64, y: f64, width: f64, height: f64 },
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct ShellAnchorPayload {
    x: f64,
}

#[derive(Clone, Copy)]
struct RequestedPanelSize {
    height: f64,
    width: f64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SyncedPanelFrame {
    height: f64,
    height_clamped: bool,
    width: f64,
    width_clamped: bool,
}

/// Stores the last open target so panel resizing keeps the window anchored to the tray.
fn panel_anchor_state() -> &'static Mutex<Option<PanelAnchorTarget>> {
    static PANEL_ANCHOR_STATE: OnceLock<Mutex<Option<PanelAnchorTarget>>> = OnceLock::new();
    PANEL_ANCHOR_STATE.get_or_init(|| Mutex::new(None))
}

/// Persists the latest tray or cursor target used to open GooBar's panel.
fn set_panel_anchor_target(target: PanelAnchorTarget) {
    if let Ok(mut state) = panel_anchor_state().lock() {
        *state = Some(target);
    }
}

/// Returns the most recent tray or cursor anchor used for positioning the panel.
fn get_panel_anchor_target() -> Option<PanelAnchorTarget> {
    panel_anchor_state().lock().ok().and_then(|state| *state)
}

/// Positions GooBar under the current cursor when opened from the tray menu.
pub fn position_panel_near_cursor(app_handle: &AppHandle) {
    let Some(window) = app_handle.get_webview_window("main") else {
        return;
    };
    let Some((cursor_x, cursor_y)) = current_cursor_logical_point(&window) else {
        return;
    };

    let target = PanelAnchorTarget::Cursor {
        x: cursor_x,
        y: cursor_y,
    };
    set_panel_anchor_target(target);
    let _ = position_panel_for_target(app_handle, target, None);
}

/// Positions GooBar directly under the tray icon and records that anchor for future resizes.
pub fn position_panel_at_tray_icon(app_handle: &AppHandle, icon_position: Position, icon_size: Size) {
    let Some(window) = app_handle.get_webview_window("main") else {
        return;
    };
    let target = tray_target_from_bounds(&window, icon_position, icon_size);
    set_panel_anchor_target(target);
    let _ = position_panel_for_target(app_handle, target, None);
}

/// Resizes GooBar's panel to the measured content size and repositions it around the latest anchor.
#[tauri::command]
pub fn sync_panel_frame(app_handle: AppHandle, width: f64, height: f64) -> Result<SyncedPanelFrame, String> {
    let Some(window) = app_handle.get_webview_window("main") else {
        return Err("panel window is not available".into());
    };

    let max_height = current_target_monitor(&window)
        .map(|monitor| monitor.work_area().size.height as f64 / monitor.scale_factor() - 24.0)
        .unwrap_or(PANEL_MAX_HEIGHT)
        .clamp(PANEL_MIN_HEIGHT, PANEL_MAX_HEIGHT);
    let max_width = current_target_monitor(&window)
        .map(|monitor| monitor.work_area().size.width as f64 / monitor.scale_factor() - 24.0)
        .unwrap_or(PANEL_MAX_WIDTH)
        .clamp(PANEL_MIN_WIDTH, PANEL_MAX_WIDTH);

    let next_width = width.clamp(PANEL_MIN_WIDTH, max_width);
    let next_height = height.clamp(PANEL_MIN_HEIGHT, max_height);

    window
        .set_min_size(Some(LogicalSize::new(PANEL_MIN_WIDTH, PANEL_MIN_HEIGHT)))
        .map_err(|error| error.to_string())?;
    window
        .set_max_size(Some(LogicalSize::new(max_width, max_height)))
        .map_err(|error| error.to_string())?;
    window
        .set_size(LogicalSize::new(next_width, next_height))
        .map_err(|error| error.to_string())?;

    if let Some(target) = get_panel_anchor_target() {
        position_panel_for_target(
            &app_handle,
            target,
            Some(RequestedPanelSize {
                height: next_height,
                width: next_width,
            }),
        )
        .map_err(|error| error.to_string())?;
    }

    Ok(SyncedPanelFrame {
        height: next_height,
        height_clamped: next_height < height,
        width: next_width,
        width_clamped: next_width < width,
    })
}

/// Chooses the monitor that owns the current tray or cursor target.
fn current_target_monitor(window: &tauri::WebviewWindow) -> Option<tauri::Monitor> {
    match get_panel_anchor_target() {
        Some(PanelAnchorTarget::Cursor { x, y }) => monitor_from_logical_point(window, x, y),
        Some(PanelAnchorTarget::Tray {
            x,
            y,
            width,
            height,
        }) => monitor_from_logical_point(window, x + width / 2.0, y + height / 2.0),
        None => window.current_monitor().ok().flatten().or_else(|| window.primary_monitor().ok().flatten()),
    }
}

/// Recomputes the physical panel frame and notifies the webview where the top anchor should render.
fn position_panel_for_target(
    app_handle: &AppHandle,
    target: PanelAnchorTarget,
    requested_size: Option<RequestedPanelSize>,
) -> tauri::Result<()> {
    let window = app_handle.get_webview_window("main").unwrap();
    let Some(monitor) = monitor_for_target(&window, target)
        .or_else(|| window.current_monitor().ok().flatten())
        .or_else(|| window.primary_monitor().ok().flatten())
    else {
        return Ok(());
    };
    let panel_width = requested_size
        .map(|size| size.width)
        .unwrap_or_else(|| panel_width(&window));
    let panel_height = requested_size
        .map(|size| size.height)
        .unwrap_or_else(|| panel_height(&window));
    let (work_area_x, work_area_y, work_area_width, work_area_height) = monitor_work_area_logical(&monitor);

    let (anchor_center_x, desired_y) = match target {
        PanelAnchorTarget::Cursor { x, y } => (x, y + CURSOR_VERTICAL_GAP),
        PanelAnchorTarget::Tray {
            x,
            y,
            width,
            height,
        } => (x + width / 2.0, y + height + TRAY_VERTICAL_GAP),
    };

    let min_x = work_area_x + SIDE_EDGE_INSET;
    let max_x = work_area_x + work_area_width - panel_width - SIDE_EDGE_INSET;
    let panel_x = (anchor_center_x - panel_width / 2.0).clamp(min_x, max_x.max(min_x));
    let min_y = work_area_y;
    let max_y = work_area_y + work_area_height - panel_height - BOTTOM_EDGE_INSET;
    let panel_y = desired_y.clamp(min_y, max_y.max(min_y));

    window.set_position(LogicalPosition::new(panel_x, panel_y))?;
    emit_anchor_offset(app_handle, anchor_center_x - panel_x, panel_width);

    Ok(())
}

/// Converts macOS tray bounds into unified logical desktop coordinates using the cursor monitor.
fn tray_target_from_bounds(window: &tauri::WebviewWindow, icon_position: Position, icon_size: Size) -> PanelAnchorTarget {
    let (icon_hybrid_x, icon_hybrid_y) = match icon_position {
        Position::Physical(position) => (position.x as f64, position.y as f64),
        Position::Logical(position) => (position.x, position.y),
    };
    let (icon_hybrid_width, icon_hybrid_height) = match icon_size {
        Size::Physical(size) => (size.width as f64, size.height as f64),
        Size::Logical(size) => (size.width, size.height),
    };

    let monitor = current_cursor_logical_point(window)
        .and_then(|(cursor_x, cursor_y)| monitor_from_logical_point(window, cursor_x, cursor_y))
        .or_else(|| window.current_monitor().ok().flatten())
        .or_else(|| window.primary_monitor().ok().flatten());

    let Some(monitor) = monitor else {
        return PanelAnchorTarget::Tray {
            x: icon_hybrid_x,
            y: icon_hybrid_y,
            width: icon_hybrid_width,
            height: icon_hybrid_height,
        };
    };

    let scale_factor = monitor.scale_factor();
    let logical_x = monitor.position().x as f64 / scale_factor;
    let logical_y = monitor.position().y as f64 / scale_factor;
    let physical_origin_x = logical_x * scale_factor;
    let physical_origin_y = logical_y * scale_factor;

    PanelAnchorTarget::Tray {
        x: logical_x + (icon_hybrid_x - physical_origin_x) / scale_factor,
        y: logical_y + (icon_hybrid_y - physical_origin_y) / scale_factor,
        width: icon_hybrid_width / scale_factor,
        height: icon_hybrid_height / scale_factor,
    }
}

/// Returns the global cursor location in macOS logical coordinates with a top-left origin.
fn current_cursor_logical_point(window: &tauri::WebviewWindow) -> Option<(f64, f64)> {
    let mouse_location = NSEvent::mouseLocation();
    let primary_monitor = window.primary_monitor().ok().flatten()?;
    let primary_height = primary_monitor.size().height as f64 / primary_monitor.scale_factor();

    Some((mouse_location.x, primary_height - mouse_location.y))
}

/// Converts a Tauri monitor work area into unified logical desktop coordinates.
fn monitor_work_area_logical(monitor: &Monitor) -> (f64, f64, f64, f64) {
    let scale_factor = monitor.scale_factor();
    let work_area = monitor.work_area();

    (
        work_area.position.x as f64 / scale_factor,
        work_area.position.y as f64 / scale_factor,
        work_area.size.width as f64 / scale_factor,
        work_area.size.height as f64 / scale_factor,
    )
}

/// Returns the monitor containing a point in macOS unified logical desktop space.
fn monitor_from_logical_point(
    window: &tauri::WebviewWindow,
    point_x: f64,
    point_y: f64,
) -> Option<tauri::Monitor> {
    let monitors = window.available_monitors().ok()?;

    for monitor in monitors {
        let scale_factor = monitor.scale_factor();
        let logical_x = monitor.position().x as f64 / scale_factor;
        let logical_y = monitor.position().y as f64 / scale_factor;
        let logical_width = monitor.size().width as f64 / scale_factor;
        let logical_height = monitor.size().height as f64 / scale_factor;

        let contains_x = point_x >= logical_x && point_x < logical_x + logical_width;
        let contains_y = point_y >= logical_y && point_y < logical_y + logical_height;

        if contains_x && contains_y {
            return Some(monitor);
        }
    }

    None
}

/// Resolves the monitor that should be used for the supplied tray or cursor anchor.
fn monitor_for_target(
    window: &tauri::WebviewWindow,
    target: PanelAnchorTarget,
) -> Option<tauri::Monitor> {
    match target {
        PanelAnchorTarget::Cursor { x, y } => monitor_from_logical_point(window, x, y),
        PanelAnchorTarget::Tray {
            x,
            y,
            width,
            height,
        } => monitor_from_logical_point(window, x + width / 2.0, y + height / 2.0),
    }
}

/// Emits the logical x-offset that keeps the panel arrow visually attached to its tray anchor.
fn emit_anchor_offset(app_handle: &AppHandle, anchor_offset: f64, panel_width: f64) {
    let logical_offset = anchor_offset.clamp(28.0, (panel_width - 28.0).max(28.0));
    let _ = app_handle.emit_to("main", SHELL_ANCHOR_EVENT, ShellAnchorPayload { x: logical_offset });
}

/// Returns the panel's outer width in logical points with a safe startup fallback.
fn panel_width(window: &tauri::WebviewWindow) -> f64 {
    match (window.outer_size(), window.scale_factor()) {
        (Ok(size), Ok(scale_factor)) => size.width as f64 / scale_factor,
        _ => 360.0,
    }
}

/// Returns the panel's outer height in logical points with a safe startup fallback.
fn panel_height(window: &tauri::WebviewWindow) -> f64 {
    match (window.outer_size(), window.scale_factor()) {
        (Ok(size), Ok(scale_factor)) => size.height as f64 / scale_factor,
        _ => 332.0,
    }
}
