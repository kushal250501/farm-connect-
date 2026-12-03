"use client";

import { CheckCircle2, X, XCircle } from "lucide-react";
import { useToastStore } from "@/lib/toast-store";
import { cn } from "@/lib/utils";

export default function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex flex-col items-center gap-2.5 sm:items-end sm:right-5 sm:left-auto">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto flex w-[calc(100vw-2rem)] max-w-sm items-center gap-3 rounded-2xl border border-white/10 bg-card/90 px-4 py-3 text-sm shadow-soft-lg backdrop-blur-xl animate-toast-in"
          )}
        >
          {t.variant === "success" && (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <CheckCircle2 size={16} strokeWidth={2.2} />
            </span>
          )}
          {t.variant === "error" && (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-destructive/15 text-destructive border border-destructive/30">
              <XCircle size={16} strokeWidth={2.2} />
            </span>
          )}
          <span className="flex-1 font-medium text-foreground text-xs leading-relaxed">
            {t.message}
          </span>
          <button
            onClick={() => dismiss(t.id)}
            className="flex h-6 w-6 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
