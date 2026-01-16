import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_2px_8px_-2px_hsl(215_50%_10%_/_0.08)] hover:shadow-[0_8px_24px_-4px_hsl(215_50%_10%_/_0.12)] active:scale-[0.98]",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-[0_2px_8px_-2px_hsl(215_50%_10%_/_0.08)]",
        outline: "border-2 border-input bg-background hover:bg-secondary hover:text-secondary-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 shadow-[0_2px_8px_-2px_hsl(215_50%_10%_/_0.08)]",
        ghost: "hover:bg-secondary hover:text-secondary-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        hero: "bg-gradient-to-r from-[hsl(215_60%_18%)] via-[hsl(210_55%_28%)] to-[hsl(205_50%_38%)] text-white shadow-[0_0_40px_hsl(130_70%_45%_/_0.2)] hover:shadow-[0_16px_48px_-8px_hsl(215_50%_10%_/_0.15)] hover:scale-[1.02] active:scale-[0.98] font-bold",
        accent: "bg-gradient-to-r from-[hsl(130_70%_40%)] to-[hsl(145_65%_50%)] text-white shadow-[0_0_30px_hsl(130_70%_45%_/_0.3)] hover:shadow-[0_0_40px_hsl(130_70%_45%_/_0.4)] hover:scale-[1.02] active:scale-[0.98] font-bold",
        status: "text-white font-semibold shadow-[0_2px_8px_-2px_hsl(215_50%_10%_/_0.08)]",
      },
      size: {
        default: "h-11 px-5 py-2",
        sm: "h-9 rounded-md px-4",
        lg: "h-14 rounded-xl px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
