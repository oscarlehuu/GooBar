import type { PropsWithChildren, RefObject } from "react";

import { motion, useReducedMotion } from "framer-motion";

interface PanelShellProps extends PropsWithChildren {
  anchorX: number;
  connectedCount: number;
  isHeightClamped: boolean;
  panelHeight: number;
  panelRef: RefObject<HTMLDivElement | null>;
  statusLabel: string;
}

const PANEL_WRAPPER_VERTICAL_PADDING = 22;

/**
 * Wraps GooBar content in the tray-anchored panel shell used across auth and Drive states.
 */
export function PanelShell({
  anchorX,
  children,
  connectedCount,
  isHeightClamped,
  panelHeight,
  panelRef,
  statusLabel,
}: PanelShellProps) {
  const reduceMotion = useReducedMotion();
  const constrainedSurfaceHeight =
    isHeightClamped && panelHeight > PANEL_WRAPPER_VERTICAL_PADDING
      ? panelHeight - PANEL_WRAPPER_VERTICAL_PADDING
      : undefined;
  const panelSurfaceStyle = {
    transformOrigin: `${anchorX}px top`,
    ...(constrainedSurfaceHeight
      ? { maxHeight: `${constrainedSurfaceHeight}px` }
      : {}),
  };

  return (
    <div
      ref={panelRef}
      className="relative w-[22.5rem] max-w-[22.5rem] px-2.5 pb-2.5 pt-0.5"
    >
      <div
        className="pointer-events-none absolute top-0 z-20 -translate-x-1/2 transition-[left] duration-150 ease-out"
        style={{ left: `${anchorX}px` }}
      >
        <div className="panel-tray-notch" />
      </div>

      <motion.div
        animate={reduceMotion ? undefined : { opacity: 1, scale: 1 }}
        className="panel-ring panel-shell-surface hide-scrollbar relative mt-2 overflow-x-hidden overflow-y-auto rounded-[20px] px-5 pb-5 pt-5 backdrop-blur-[28px]"
        data-native-panel-surface
        initial={reduceMotion ? undefined : { opacity: 0, scale: 0.985 }}
        style={panelSurfaceStyle}
        transition={{ duration: 0.18, ease: "easeOut" }}
      >
        <header className="mb-4 flex items-start justify-between gap-3 border-b border-white/6 pb-4">
          <div className="space-y-1">
            <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--color-text-subtle)]">
              Menu bar workspace
            </p>
            <p className="text-[20px] font-bold tracking-tight text-[var(--color-text)]">
              GooBar
            </p>
            <p className="max-w-[28ch] text-[12px] leading-5 text-[var(--color-text-muted)]">
              Fast Gmail, Calendar, and Drive access.
            </p>
          </div>

          <div className="space-y-2 text-right">
            <div className="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-[11px] text-[var(--color-text-muted)] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              {statusLabel}
            </div>
            <p className="text-[11px] text-[var(--color-text-subtle)]">
              {connectedCount > 0 ? `${connectedCount} connected` : "Auth first"}
            </p>
          </div>
        </header>

        {children}

        <footer className="mt-4 border-t border-white/8 pt-3 text-[11px] leading-5 text-[var(--color-text-muted)]">
          GooBar only connects through Google sign-in. It does not read browser
          sessions silently.
        </footer>
      </motion.div>
    </div>
  );
}
