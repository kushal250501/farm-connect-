import { cn } from "@/lib/utils";

export default function Badge({
  className,
  variant = "default",
  children,
}: {
  className?: string;
  variant?: "default" | "accent" | "secondary" | "outline";
  children: React.ReactNode;
}) {
  const variants = {
    default:
      "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.15)]",
    accent:
      "border border-amber-500/35 bg-amber-500/10 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.15)]",
    secondary:
      "border border-emerald-700/30 bg-secondary text-emerald-200",
    outline:
      "border border-white/10 bg-white/[0.04] text-muted-foreground",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide backdrop-blur-md",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
