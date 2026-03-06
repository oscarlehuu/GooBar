import type { ReactNode } from "react";

import { Card } from "@/shared/ui/card";

interface PanelStateCardProps {
  action?: ReactNode;
  body: string;
  children?: ReactNode;
  icon: ReactNode;
  title: string;
}

/**
 * Presents one compact GooBar state block for onboarding, install, auth, and error steps.
 */
export function PanelStateCard({
  action,
  body,
  children,
  icon,
  title,
}: PanelStateCardProps) {
  return (
    <Card className="rounded-[16px] p-4">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-[12px] border border-white/8 bg-white/6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
          {icon}
        </div>
        <div className="space-y-1">
          <h2 className="text-[15px] font-semibold text-[var(--color-text)]">
            {title}
          </h2>
          <p className="max-w-[31ch] text-[12px] leading-5 text-[var(--color-text-muted)]">
            {body}
          </p>
        </div>
      </div>

      {children}

      {action ? <div className="mt-4">{action}</div> : null}
    </Card>
  );
}
