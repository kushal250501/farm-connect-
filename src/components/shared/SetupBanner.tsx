import { AlertTriangle } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/env";

export default function SetupBanner() {
  if (isSupabaseConfigured()) return null;

  return (
    <div className="bg-destructive text-destructive-foreground text-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 sm:px-6 lg:px-8">
        <AlertTriangle size={16} className="shrink-0" />
        <p>
          Supabase isn&apos;t configured yet — copy{" "}
          <code className="rounded bg-black/20 px-1">.env.local.example</code>{" "}
          to <code className="rounded bg-black/20 px-1">.env.local</code> and
          add your project keys. See README.md for setup steps.
        </p>
      </div>
    </div>
  );
}
