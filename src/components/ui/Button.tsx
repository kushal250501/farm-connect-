import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
type Size = "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  primary:
    "rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-black font-semibold shadow-soft hover:from-emerald-400 hover:to-emerald-500 hover:shadow-glow hover:-translate-y-0.5",
  secondary:
    "rounded-xl bg-secondary/85 text-secondary-foreground border border-emerald-500/25 shadow-soft hover:bg-secondary hover:border-emerald-500/45 hover:-translate-y-0.5",
  outline:
    "rounded-xl border border-white/12 bg-white/[0.04] text-foreground hover:bg-white/[0.08] hover:border-emerald-500/40 hover:text-emerald-300 hover:-translate-y-0.5",
  ghost:
    "rounded-xl bg-transparent text-muted-foreground hover:text-foreground hover:bg-white/[0.06]",
  destructive:
    "rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-soft hover:-translate-y-0.5",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-9.5 px-4 text-xs gap-1.5 font-medium",
  md: "h-12 px-6 text-[15px] gap-2 font-semibold",
  lg: "h-14 px-8 text-base gap-2.5 font-semibold",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center transition-all duration-200 cursor-pointer select-none active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none disabled:active:scale-100",
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export default Button;
