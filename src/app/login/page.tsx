"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Leaf, Lock, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { withTimeout } from "@/lib/with-timeout";
import Button from "@/components/ui/Button";
import PasswordInput from "@/components/ui/PasswordInput";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError("Supabase isn't configured yet — see README.md for setup steps.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error: signInError } = await withTimeout(
        supabase.auth.signInWithPassword({ email, password })
      );
      if (signInError) throw signInError;

      if (next) {
        router.push(next);
      } else {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .maybeSingle();
        router.push(profile?.role === "farmer" ? "/dashboard" : "/marketplace");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't log in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex flex-1 items-center justify-center px-4 py-20 sm:px-6">
      {/* Background ambient lighting */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 30%, rgba(16,185,129,0.1), transparent 60%)",
        }}
      />

      <div className="relative w-full max-w-md rounded-3xl border border-white/[0.08] bg-card/75 p-8 shadow-soft-lg backdrop-blur-xl sm:p-10">
        <div className="mb-8 text-center">
          <span className="mx-auto flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-black shadow-[0_0_20px_rgba(16,185,129,0.35)]">
            <Leaf size={24} strokeWidth={2.5} />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Sign in to your buyer account or farmer dashboard.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs font-medium text-destructive">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Email address
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                placeholder="farmer@example.com"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Password
            <PasswordInput
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="mt-3 w-full shadow-glow"
          >
            {submitting ? "Signing in..." : "Sign in"}
            <ArrowRight size={16} />
          </Button>
        </form>

        <div className="mt-8 border-t border-white/[0.08] pt-6 text-center text-xs text-muted-foreground">
          New to farm-connect?{" "}
          <Link
            href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"}
            className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            Create an account &rarr;
          </Link>
        </div>

        {/* Demo credentials hint */}
        <div className="mt-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-[11px] text-muted-foreground">
          <p className="font-semibold text-foreground">Demo Accounts (Password: <code className="text-emerald-400">farmconnect-demo</code>)</p>
          <div className="mt-1 flex flex-col gap-1">
            <span>• Farmer: <code className="text-foreground">noyerdore@example.com</code></span>
            <span>• Buyer: <code className="text-foreground">buyer@example.com</code></span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
