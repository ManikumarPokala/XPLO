import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#7C3AED] text-white shadow-[0_0_20px_rgba(124,58,237,0.3)] hover:bg-[#8B5CF6] active:scale-[0.99]",
        cyan:
          "bg-[#06B6D4] text-[#081018] hover:bg-[#22D3EE] shadow-[0_0_16px_rgba(34,211,238,0.22)]",
        secondary:
          "bg-[#171C2B] text-slate-100 border border-white/10 hover:border-[#8B5CF6]/50 hover:bg-[#1E2538]",
        outline:
          "border border-white/12 bg-transparent text-slate-200 hover:bg-white/5 hover:border-white/25",
        ghost: "text-slate-300 hover:bg-white/6 hover:text-white",
        destructive:
          "bg-rose-600/90 text-white hover:bg-rose-500",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-12 rounded-xl px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
