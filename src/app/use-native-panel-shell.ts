import { invoke, isTauri } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const DEFAULT_ANCHOR_X = 180;
const FILE_PICKER_AUTO_HIDE_GRACE_MS = 6000;
const PANEL_CHROME_HEIGHT = 22;
const PANEL_CHROME_WIDTH = 20;
const PANEL_SURFACE_SELECTOR = "[data-native-panel-surface]";

interface ShellAnchorPayload {
  x: number;
}

interface SyncedPanelFrame {
  height: number;
  heightClamped: boolean;
  width: number;
  widthClamped: boolean;
}

/**
 * Keeps GooBar's panel sized to its content and aligned with the native tray anchor.
 */
export function useNativePanelShell() {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [anchorX, setAnchorX] = useState(DEFAULT_ANCHOR_X);
  const [panelFrame, setPanelFrame] = useState<SyncedPanelFrame>({
    height: 0,
    heightClamped: false,
    width: 0,
    widthClamped: false,
  });

  useEffect(() => {
    if (!isTauri()) {
      return;
    }

    let isDisposed = false;
    let unlisten: undefined | (() => void);

    void listen<ShellAnchorPayload>("shell-anchor-updated", (event) => {
      if (!isDisposed) {
        setAnchorX(event.payload.x);
      }
    }).then((dispose) => {
      if (isDisposed) {
        dispose();
        return;
      }

      unlisten = dispose;
    });

    return () => {
      isDisposed = true;
      unlisten?.();
    };
  }, []);

  useLayoutEffect(() => {
    if (!isTauri()) {
      return;
    }

    const element = panelRef.current;
    if (!element) {
      return;
    }

    let animationFrame = 0;
    let lastWidth = 0;
    let lastHeight = 0;

    const syncPanelFrame = async () => {
      const surface = element.querySelector<HTMLElement>(PANEL_SURFACE_SELECTOR);
      const bounds = surface?.getBoundingClientRect() ?? element.getBoundingClientRect();
      const overflowHeight = surface
        ? Math.max(0, surface.scrollHeight - surface.clientHeight)
        : 0;
      const nextWidth = Math.ceil(
        bounds.width + (surface ? PANEL_CHROME_WIDTH : 0),
      );
      const nextHeight = Math.ceil(
        bounds.height + overflowHeight + (surface ? PANEL_CHROME_HEIGHT : 0),
      );

      if (nextWidth === lastWidth && nextHeight === lastHeight) {
        return;
      }

      try {
        const frame = await invoke<SyncedPanelFrame>("sync_panel_frame", {
          width: nextWidth,
          height: nextHeight,
        });
        lastWidth = nextWidth;
        lastHeight = nextHeight;

        setPanelFrame((currentFrame) =>
          currentFrame.height === frame.height &&
          currentFrame.heightClamped === frame.heightClamped &&
          currentFrame.width === frame.width &&
          currentFrame.widthClamped === frame.widthClamped
            ? currentFrame
            : frame,
        );
      } catch (error) {
        lastWidth = 0;
        lastHeight = 0;
        console.error("Unable to sync native panel frame", error);
      }
    };

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(() => {
        void syncPanelFrame();
      });
    });

    observer.observe(element);
    const surface = element.querySelector<HTMLElement>(PANEL_SURFACE_SELECTOR);
    if (surface) {
      observer.observe(surface);
    }
    void syncPanelFrame();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  /**
   * Pauses native auto-hide while the panel hands control to a system-owned UI flow.
   */
  const suspendPanelAutoHide = async (
    durationMs = FILE_PICKER_AUTO_HIDE_GRACE_MS,
  ) => {
    if (!isTauri()) {
      return;
    }

    await invoke("suspend_panel_auto_hide", { durationMs });
  };

  return {
    anchorX,
    isHeightClamped: panelFrame.heightClamped,
    panelHeight: panelFrame.height,
    panelRef,
    suspendPanelAutoHide,
  };
}
