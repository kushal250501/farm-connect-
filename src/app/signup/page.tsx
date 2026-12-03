"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, Leaf, Sprout, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { withTimeout } from "@/lib/with-timeout";
import Button from "@/components/ui/Button";
import PasswordInput from "@/components/ui/PasswordInput";
import FarmOnboardingForm, {
  type FarmOnboardingValues,
} from "@/components/auth/FarmOnboardingForm";
import { cn } from "@/lib/utils";

const accountSchema = z.object({
  full_name: z.string().min(2, { error: "Enter your name." }).trim(),
  email: z.email({ error: "Enter a valid email." }).trim(),
  password: z.string().min(6, { error: "At least 6 characters." }),
  role: z.enum(["buyer", "farmer"], { error: "Choose an account type." }),
});

type AccountForm = z.infer<typeof accountSchema>;

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");

  const [step, setStep] = useState<"account" | "farm">("account");
  const [accountData, setAccountData] = useState<AccountForm | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const accountForm = useForm<AccountForm>({
    resolver: zodResolver(accountSchema),
    defaultValues: { role: "buyer" },
  });

  async function createAccount(data: AccountForm) {
    setServerError(null);
    if (!isSupabaseConfigured()) {
      setServerError(
        "Supabase isn't configured yet — see README.md for setup steps."
      );
      return;
    }
    if (data.role === "farmer") {
      setAccountData(data);
      setStep("farm");
      return;
    }
    await finishSignup(data, null);
  }

  async function finishSignup(
    data: AccountForm,
    farm: FarmOnboardingValues | null
  ) {
    setServerError(null);
    setSubmitting(true);
    try {
      // 1. Call server-side signup route which auto-confirms user and avoids email rate limit
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, farm }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Failed to create account.");
      }

      // 2. Establish client authentication session in browser
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });
      if (signInError) throw signInError;

      if (data.role === "farmer") {
        router.push(next || "/dashboard");
      } else {
        router.push(next || "/marketplace");
      }
      router.refresh();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong.");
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
            {step === "account" ? "Create your account" : "Tell us about your farm"}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {step === "account"
              ? "Join the direct farm-to-table network across Karnataka."
              : "This helps local buyers and visitors discover you on the map."}
          </p>
        </div>

        {serverError && (
          <div className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs font-medium text-destructive">
            {serverError}
          </div>
        )}

        {step === "account" && (
          <form
            onSubmit={accountForm.handleSubmit(createAccount)}
            className="flex flex-col gap-4"
          >
            <div className="grid grid-cols-2 gap-3">
              <RoleOption
                icon={User}
                label="I'm a buyer"
                value="buyer"
                register={accountForm.register}
                current={accountForm.watch("role")}
              />
              <RoleOption
                icon={Sprout}
                label="I'm a producer"
                value="farmer"
                register={accountForm.register}
                current={accountForm.watch("role")}
              />
            </div>

            <Field label="Full name" error={accountForm.formState.errors.full_name?.message}>
              <input
                {...accountForm.register("full_name")}
                className="input"
                placeholder={
                  accountForm.watch("role") === "farmer"
                    ? "Enter your full name (e.g. John Smith / Farmer Name)"
                    : "Enter your full name (e.g. John Smith)"
                }
              />
            </Field>

            <Field label="Email" error={accountForm.formState.errors.email?.message}>
              <input
                {...accountForm.register("email")}
                type="email"
                className="input"
                placeholder="you@example.com"
              />
            </Field>

            <Field label="Password" error={accountForm.formState.errors.password?.message}>
              <PasswordInput
                {...accountForm.register("password")}
                placeholder="At least 6 characters"
              />
            </Field>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="mt-3 w-full shadow-glow"
            >
              {submitting ? "Creating account..." : "Continue"}
              <ArrowRight size={16} />
            </Button>
          </form>
        )}

        {step === "farm" && accountData && (
          <FarmOnboardingForm
            submitting={submitting}
            submitLabel="Create account"
            onBack={() => setStep("account")}
            onSubmit={(farm) => finishSignup(accountData, farm)}
          />
        )}

        <div className="mt-8 border-t border-white/[0.08] pt-6 text-center text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
            className="font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            Log in &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
      {label}
      {children}
      {error && <span className="text-xs font-medium text-destructive lowercase tracking-normal">{error}</span>}
    </label>
  );
}

function RoleOption({
  icon: Icon,
  label,
  value,
  register,
  current,
}: {
  icon: typeof User;
  label: string;
  value: "buyer" | "farmer";
  register: ReturnType<typeof useForm<AccountForm>>["register"];
  current: string;
}) {
  const isSelected = current === value;
  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-4 text-xs font-semibold transition-all duration-200",
        isSelected
          ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300 shadow-glow"
          : "border-white/[0.08] bg-white/[0.02] text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
      )}
    >
      <input type="radio" value={value} {...register("role")} className="sr-only" />
      <Icon size={22} className={isSelected ? "text-emerald-400" : "text-muted-foreground"} />
      {label}
    </label>
  );
}
