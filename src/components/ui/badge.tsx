import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#8B5CF6]/40 bg-[#8B5CF6]/15 text-purple-200",
        cyan: "border-[#22D3EE]/35 bg-[#22D3EE]/12 text-cyan-200",
        success: "border-emerald-500/35 bg-emerald-500/12 text-emerald-300",
        warning: "border-amber-500/35 bg-amber-500/12 text-amber-200",
        outline: "border-white/15 bg-white/5 text-slate-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
