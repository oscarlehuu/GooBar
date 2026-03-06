import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/shared/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "border-transparent bg-[var(--color-accent)] px-4 py-2.5 text-[var(--color-accent-foreground)] hover:bg-[#ff9a57]",
        secondary:
          "border-[color:var(--color-border)] bg-white/4 px-4 py-2.5 text-[var(--color-text)] hover:bg-white/8",
        ghost:
          "border-transparent bg-transparent px-3 py-2 text-[var(--color-text-muted)] hover:bg-white/6 hover:text-[var(--color-text)]",
      },
      size: {
        default: "h-11",
        sm: "h-9 text-xs",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

/**
 * Renders GooBar's primary action button with shadcn-style variants.
 */
export function Button({
  asChild = false,
  className,
  size,
  variant,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
