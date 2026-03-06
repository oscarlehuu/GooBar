import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cn } from "@/shared/lib/utils";

interface ProgressProps {
  value: number;
  className?: string;
}

/**
 * Shows compact install/auth progress without adding heavy motion to the panel.
 */
export function Progress({ className, value }: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      className={cn(
        "relative h-2 overflow-hidden rounded-full bg-white/7",
        className,
      )}
      value={value}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-[var(--color-accent)] transition-transform duration-300"
        style={{ transform: `translateX(-${100 - value}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
