import { AlertCircle } from "lucide-react";

interface BannerProps {
  children: string;
  tone: "danger" | "warning";
}

/**
 * Shows a compact inline warning or error without forcing GooBar out of the Drive view.
 */
export function DriveHomeBanner({ children, tone }: BannerProps) {
  const toneClass =
    tone === "danger"
      ? "border-[color:rgba(255,123,123,0.22)] bg-[rgba(255,123,123,0.08)]"
      : "border-[color:rgba(255,138,60,0.22)] bg-[rgba(255,138,60,0.08)]";

  return (
    <div className={`flex items-start gap-2 rounded-[14px] border px-3 py-2.5 ${toneClass}`}>
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-[var(--color-accent)]" />
      <p className="text-[12px] leading-5 text-[var(--color-text-muted)]">
        {children}
      </p>
    </div>
  );
}

interface StatusPillProps {
  label: string;
}

/**
 * Displays one small status badge in the Drive home header without taking over the layout.
 */
export function DriveHomeStatusPill({ label }: StatusPillProps) {
  return (
    <div className="rounded-full border border-white/8 bg-white/4 px-2.5 py-1 text-[11px] text-[var(--color-text-muted)]">
      {label}
    </div>
  );
}
