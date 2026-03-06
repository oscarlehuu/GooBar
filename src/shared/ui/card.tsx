import { type HTMLAttributes } from "react";

import { cn } from "@/shared/lib/utils";

/**
 * Wraps panel sections in GooBar's elevated glass-like card surface.
 */
export function Card({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "panel-ring rounded-3xl bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))] backdrop-blur-xl",
        className,
      )}
      {...props}
    />
  );
}
