"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Info,
  Loader2,
  Lock,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatPriceEUR } from "@/lib/utils";
import Button from "@/components/ui/Button";

type PaymentTab = "card" | "paypal" | "instant";

interface DemoCardForm {
  name: string;
  number: string;
  expiry: string;
  cvv: string;
  remember: boolean;
}

const TEST_CARDS = {
  success: {
    label: "Success Card",
    name: "Demo Customer",
    number: "4242 4242 4242 4242",
    expiry: "12/30",
    cvv: "123",
  },
  declined: {
    label: "Declined Card",
    name: "Demo Customer",
    number: "4000 0000 0000 9995",
    expiry: "12/30",
    cvv: "123",
  },
  auth: {
    label: "3D Secure Card",
    name: "Demo Customer",
    number: "4000 0000 0000 0341",
    expiry: "12/30",
    cvv: "123",
  },
};

function formatCardNumber(val: string): string {
  const digits = val.replace(/\D/g, "").slice(0, 16);
  const parts: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    parts.push(digits.substring(i, i + 4));
  }
  return parts.join(" ");
}

function formatExpiry(val: string): string {
  const digits = val.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}`;
}

function detectCardBrand(num: string): "visa" | "mastercard" | "rupay" | "amex" | "generic" {
  const clean = num.replace(/\s+/g, "");
  if (clean.startsWith("4")) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(clean)) return "mastercard";
  if (/^(34|37)/.test(clean)) return "amex";
  if (/^(60|65|35)/.test(clean)) return "rupay";
  return "generic";
}

export default function CheckoutClient({
  userEmail,
  userName,
}: {
  userEmail: string;
  userName: string;
}) {
  const router = useRouter();
  const lines = useCartStore((s) => s.lines);
  const fulfillmentByProducer = useCartStore((s) => s.fulfillmentByProducer);
  const clearCart = useCartStore((s) => s.clear);

  const [activeTab, setActiveTab] = useState<PaymentTab>("card");
  const [form, setForm] = useState<DemoCardForm>({
    name: userName || "Demo Customer",
    number: "4242 4242 4242 4242",
    expiry: "12/30",
    cvv: "123",
    remember: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // 3D Secure Verification state
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState("123456");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  const subtotal = useMemo(
    () => lines.reduce((acc, l) => acc + l.price_cents * l.quantity, 0),
    [lines]
  );
  const deliveryFee = 0; // Free promotional farm direct delivery
  const total = subtotal + deliveryFee;

  const cardBrand = detectCardBrand(form.number);

  // Group items by producer for delivery review
  const producerGroups = useMemo(() => {
    const map = new Map<string, typeof lines>();
    for (const line of lines) {
      const arr = map.get(line.producer_id) ?? [];
      arr.push(line);
      map.set(line.producer_id, arr);
    }
    return Array.from(map.entries());
  }, [lines]);

  function fillPreset(key: keyof typeof TEST_CARDS) {
    const preset = TEST_CARDS[key];
    setForm((prev) => ({
      ...prev,
      name: preset.name,
      number: preset.number,
      expiry: preset.expiry,
      cvv: preset.cvv,
    }));
    setErrors({});
    setServerError(null);
  }

  function validateCardForm(): boolean {
    const errs: Record<string, string> = {};
    const cleanNum = form.number.replace(/\s+/g, "");

    if (!form.name.trim() || form.name.trim().length < 2) {
      errs.name = "Enter cardholder name.";
    }

    if (cleanNum.length < 15) {
      errs.number = "Enter a valid 15 or 16-digit card number.";
    }

    if (!/^\d{2}\/\d{2}$/.test(form.expiry)) {
      errs.expiry = "Enter MM/YY";
    } else {
      const [mm] = form.expiry.split("/").map(Number);
      if (mm < 1 || mm > 12) {
        errs.expiry = "Invalid month";
      }
    }

    const cleanCvv = form.cvv.replace(/\D/g, "");
    if (cleanCvv.length < 3) {
      errs.cvv = "3 or 4 digits";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function executeOrderPlacement(methodName: string) {
    setIsProcessing(true);
    setServerError(null);

    // Simulate 1.2s realistic processing delay
    await new Promise((r) => setTimeout(r, 1200));

    try {
      const generatedRef =
        "FC-DEMO-" + Math.random().toString(36).substring(2, 8).toUpperCase();

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((l) => ({
            product_id: l.product_id,
            quantity: l.quantity,
          })),
          fulfillmentByProducer,
          paymentMethod: methodName,
          paymentReference: generatedRef,
          isDemo: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Payment could not be processed.");
      }

      setPaymentSuccess(true);

      // Brief visual celebration before redirecting
      setTimeout(() => {
        clearCart();
        router.push(data.url);
      }, 700);
    } catch (err) {
      setIsProcessing(false);
      setServerError(
        err instanceof Error
          ? err.message
          : "Your demo payment could not be completed. Please check your payment details and try again."
      );
    }
  }

  async function handlePaymentSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    if (activeTab === "card") {
      if (!validateCardForm()) return;

      const cleanNum = form.number.replace(/\s+/g, "");

      // Demo outcome 1: 4000 0000 0000 9995 -> Declined
      if (cleanNum === "4000000000009995") {
        setIsProcessing(true);
        await new Promise((r) => setTimeout(r, 1200));
        setIsProcessing(false);
        setServerError(
          "Your demo payment could not be completed. Please check your payment details and try again."
        );
        return;
      }

      // Demo outcome 2: 4000 0000 0000 0341 -> Requires 3D Secure Authentication
      if (cleanNum === "4000000000000341") {
        setIsProcessing(true);
        await new Promise((r) => setTimeout(r, 800));
        setIsProcessing(false);
        setShowOtpModal(true);
        return;
      }

      // Demo outcome 3: Standard Card Success (4242 4242 4242 4242 or any other valid card)
      await executeOrderPlacement("card");
    } else if (activeTab === "paypal") {
      await executeOrderPlacement("paypal");
    } else if (activeTab === "instant") {
      await executeOrderPlacement("demo_instant");
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!otpCode || otpCode.trim().length < 4) {
      setOtpError("Please enter the verification code (e.g. 123456).");
      return;
    }

    setIsVerifyingOtp(true);
    setOtpError(null);
    await new Promise((r) => setTimeout(r, 1000));
    setShowOtpModal(false);
    setIsVerifyingOtp(false);

    // Proceed to finalize authenticated payment
    await executeOrderPlacement("card_3ds");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Checkout Breadcrumb / Stepper */}
      <div className="mb-8 flex items-center justify-between border-b border-white/[0.08] pb-5">
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} />
          <span>Return to cart</span>
        </Link>

        <div className="hidden sm:flex items-center gap-3 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <Check size={12} />
            </span>
            Cart & Delivery
          </span>
          <span className="h-px w-6 bg-white/20" />
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-black font-bold">
              2
            </span>
            Payment & Review
          </span>
          <span className="h-px w-6 bg-white/10" />
          <span className="flex items-center gap-1.5 text-muted-foreground/60">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/10 text-muted-foreground">
              3
            </span>
            Confirmation
          </span>
        </div>

        <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>Demo Sandbox</span>
        </div>
      </div>

      {/* Main Title & Notice */}
      <div className="mb-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Secure Checkout
          </h1>
          <span className="text-xs font-medium text-muted-foreground">
            Logged in as <strong className="text-foreground">{userEmail}</strong>
          </span>
        </div>
        <p className="mt-1 text-base text-muted-foreground">
          Complete your order with a secure demo payment.
        </p>

        {/* Global Demo Notice Banner */}
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-950/30 p-4 text-emerald-200 backdrop-blur-md">
          <Info size={20} className="mt-0.5 shrink-0 text-emerald-400" />
          <div className="text-sm">
            <p className="font-semibold text-emerald-300">
              Demo mode — no real payment will be processed.
            </p>
            <p className="mt-0.5 text-xs text-emerald-200/80">
              This is a test payment screen. No actual credit card will be charged.
              Do not enter real financial information. Test cards are provided below for immediate simulation.
            </p>
          </div>
        </div>
      </div>

      {/* Error Alert if any */}
      {serverError && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-destructive-foreground">
          <AlertCircle size={20} className="mt-0.5 shrink-0 text-destructive" />
          <div className="text-sm">
            <p className="font-semibold text-destructive">Payment unsuccessful</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {serverError}
            </p>
          </div>
        </div>
      )}

      {/* Grid: Left Column (Form) vs Right Column (Summary) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column */}
        <div className="space-y-6 lg:col-span-7">
          {/* Section 1: Delivery Review Summary */}
          <div className="rounded-2xl border border-white/[0.08] bg-card/60 p-5 backdrop-blur-md">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Truck size={18} className="text-emerald-400" />
                <h2 className="font-display text-base font-semibold text-foreground">
                  Fulfillment & Delivery
                </h2>
              </div>
              <Link
                href="/cart"
                className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Edit in cart
              </Link>
            </div>

            <div className="mt-3 divide-y divide-white/[0.04]">
              {producerGroups.map(([producerId, items]) => {
                const fulfillment = fulfillmentByProducer[producerId];
                const isDelivery = fulfillment?.type === "delivery";
                return (
                  <div key={producerId} className="py-2.5 text-sm">
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-foreground">{items[0].producer_name}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          isDelivery
                            ? "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                            : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        {isDelivery ? "Direct Delivery" : "Farm Pickup"}
                      </span>
                    </div>
                    {fulfillment?.notes && (
                      <p className="mt-1 text-xs text-muted-foreground italic">
                        Note: &ldquo;{fulfillment.notes}&rdquo;
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: Payment Method Tabs */}
          <div className="rounded-2xl border border-white/[0.08] bg-card p-6 shadow-soft-lg">
            <h2 className="font-display text-xl font-bold text-foreground">
              Select Payment Method
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Choose how you would like to simulate this transaction.
            </p>

            {/* Tabs Header */}
            <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-white/[0.03] p-1.5 border border-white/[0.06]">
              {/* Tab 1: Card */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("card");
                  setServerError(null);
                }}
                className={`flex flex-col items-center justify-center rounded-lg py-2.5 px-2 text-center transition-all cursor-pointer ${
                  activeTab === "card"
                    ? "bg-emerald-500 text-black font-bold shadow-soft"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                  <CreditCard size={16} />
                  <span>Card</span>
                </div>
                <span className="mt-0.5 text-[10px] opacity-80 hidden sm:inline">
                  Visa / Master
                </span>
              </button>

              {/* Tab 2: PayPal */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("paypal");
                  setServerError(null);
                }}
                className={`flex flex-col items-center justify-center rounded-lg py-2.5 px-2 text-center transition-all cursor-pointer ${
                  activeTab === "paypal"
                    ? "bg-[#0070ba] text-white font-bold shadow-soft"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                  <span className="font-black italic tracking-tighter">P</span>
                  <span>PayPal</span>
                </div>
                <span className="mt-0.5 text-[10px] opacity-80 hidden sm:inline">
                  Sandbox
                </span>
              </button>

              {/* Tab 3: Instant Demo */}
              <button
                type="button"
                onClick={() => {
                  setActiveTab("instant");
                  setServerError(null);
                }}
                className={`flex flex-col items-center justify-center rounded-lg py-2.5 px-2 text-center transition-all cursor-pointer ${
                  activeTab === "instant"
                    ? "bg-amber-500 text-black font-bold shadow-soft"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs sm:text-sm">
                  <Zap size={16} />
                  <span>Demo Pay</span>
                </div>
                <span className="mt-0.5 text-[10px] opacity-80 hidden sm:inline">
                  1-Click Instant
                </span>
              </button>
            </div>

            {/* TAB CONTENT */}
            <form onSubmit={handlePaymentSubmit} className="mt-6">
              {/* TAB 1: CREDIT / DEBIT CARD */}
              {activeTab === "card" && (
                <div className="space-y-4">
                  {/* Preset Test Card Chips */}
                  <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                    <p className="text-xs font-semibold text-muted-foreground mb-2 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-emerald-400" />
                      Quick Test Cards (Click to auto-fill):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => fillPreset("success")}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
                      >
                        ✓ Success (4242...)
                      </button>
                      <button
                        type="button"
                        onClick={() => fillPreset("declined")}
                        className="rounded-lg border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer"
                      >
                        ✕ Declined (9995)
                      </button>
                      <button
                        type="button"
                        onClick={() => fillPreset("auth")}
                        className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/20 transition-colors cursor-pointer"
                      >
                        🛡️ 3D Secure (0341)
                      </button>
                    </div>
                  </div>

                  {/* Cardholder Name */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. Demo Customer"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      autoComplete="off"
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Card Number with Brand Icon */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Card Number
                      </label>
                      {/* Brand indicator badges */}
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            cardBrand === "visa"
                              ? "bg-blue-600 text-white"
                              : "bg-white/[0.05] text-muted-foreground/60"
                          }`}
                        >
                          VISA
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            cardBrand === "mastercard"
                              ? "bg-amber-600 text-white"
                              : "bg-white/[0.05] text-muted-foreground/60"
                          }`}
                        >
                          MC
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            cardBrand === "rupay"
                              ? "bg-emerald-600 text-white"
                              : "bg-white/[0.05] text-muted-foreground/60"
                          }`}
                        >
                          RUPAY
                        </span>
                      </div>
                    </div>

                    <div className="relative">
                      <input
                        type="text"
                        className="input pr-12 font-mono tracking-wider"
                        placeholder="4242 4242 4242 4242"
                        value={form.number}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            number: formatCardNumber(e.target.value),
                          })
                        }
                        autoComplete="off"
                        maxLength={19}
                      />
                      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">
                        <CreditCard size={18} />
                      </div>
                    </div>
                    {errors.number && (
                      <p className="mt-1 text-xs text-destructive">
                        {errors.number}
                      </p>
                    )}
                  </div>

                  {/* Expiry and CVV */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        className="input font-mono text-center"
                        placeholder="MM/YY"
                        value={form.expiry}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            expiry: formatExpiry(e.target.value),
                          })
                        }
                        maxLength={5}
                      />
                      {errors.expiry && (
                        <p className="mt-1 text-xs text-destructive">
                          {errors.expiry}
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          CVV / CVC
                        </label>
                        <span className="text-[10px] text-muted-foreground">
                          3-digits
                        </span>
                      </div>
                      <input
                        type="password"
                        className="input font-mono text-center"
                        placeholder="123"
                        value={form.cvv}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            cvv: e.target.value.replace(/\D/g, "").slice(0, 4),
                          })
                        }
                        maxLength={4}
                      />
                      {errors.cvv && (
                        <p className="mt-1 text-xs text-destructive">
                          {errors.cvv}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Remember Card Checkbox */}
                  <label className="mt-2 flex items-center gap-2.5 text-xs text-muted-foreground cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={form.remember}
                      onChange={(e) =>
                        setForm({ ...form, remember: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-white/20 bg-white/5 text-emerald-500 accent-emerald-500"
                    />
                    <span>Remember card credentials for demo sessions</span>
                  </label>
                </div>
              )}

              {/* TAB 2: PAYPAL SANDBOX */}
              {activeTab === "paypal" && (
                <div className="rounded-2xl border border-[#0070ba]/30 bg-[#0070ba]/10 p-5 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0070ba] text-white shadow-soft">
                    <span className="text-2xl font-black italic tracking-tighter">
                      PayPal
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-foreground">
                    PayPal Demo Gateway
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
                    Simulate an approved PayPal sandbox clearance. No credentials
                    or actual PayPal account required.
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Demo Account: buyer-sandbox@farmconnect.org</span>
                  </div>
                </div>
              )}

              {/* TAB 3: INSTANT DEMO PAYMENT */}
              {activeTab === "instant" && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-black shadow-soft">
                    <Zap size={28} />
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold text-foreground">
                    Instant 1-Click Demo Checkout
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground max-w-sm mx-auto">
                    Bypass form entry completely. Generates an instant verified demo
                    reference (e.g. FC-DEMO-8K29P4) and completes your order immediately.
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-300 font-medium">
                    <Sparkles size={13} />
                    <span>Instant authorization simulation</span>
                  </div>
                </div>
              )}

              {/* Mobile Pay Button (visible on small screens) */}
              <div className="mt-6 lg:hidden">
                <Button
                  type="submit"
                  size="lg"
                  disabled={isProcessing || paymentSuccess}
                  className="w-full gap-2 text-base font-bold shadow-glow"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>Processing secure payment...</span>
                    </>
                  ) : paymentSuccess ? (
                    <>
                      <CheckCircle2 size={18} className="text-black" />
                      <span>Payment successful!</span>
                    </>
                  ) : activeTab === "paypal" ? (
                    <span>Pay with PayPal Demo ({formatPriceEUR(total)})</span>
                  ) : activeTab === "instant" ? (
                    <span>Place 1-Click Demo Order ({formatPriceEUR(total)})</span>
                  ) : (
                    <>
                      <Lock size={16} />
                      <span>Pay {formatPriceEUR(total)} securely</span>
                    </>
                  )}
                </Button>
              </div>

              {/* Security statement badge */}
              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground border-t border-white/[0.06] pt-4">
                <Lock size={13} className="text-emerald-400" />
                <span>
                  Simulated gateway &middot; PCI-compliant dummy sandbox &middot; Zero charges
                </span>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Sticky Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-6 rounded-2xl border border-white/[0.08] bg-card/90 p-6 backdrop-blur-xl shadow-soft-lg">
            <h2 className="font-display text-xl font-bold text-foreground">
              Order Summary
            </h2>

            {/* Cart Items List */}
            <div className="mt-4 max-h-72 overflow-y-auto space-y-3 pr-1 divide-y divide-white/[0.04]">
              {lines.map((line) => (
                <div key={line.product_id} className="pt-3 first:pt-0 flex items-center gap-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted/60">
                    {line.photo_url ? (
                      <Image
                        src={line.photo_url}
                        alt={line.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-muted-foreground">
                        Fresh
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">
                      {line.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {line.producer_name} &middot; {line.quantity} &times;{" "}
                      {formatPriceEUR(line.price_cents)}
                    </p>
                    <span className="inline-block mt-0.5 text-[10px] font-medium text-emerald-400 capitalize">
                      {fulfillmentByProducer[line.producer_id]?.type ?? "pickup"}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-foreground">
                    {formatPriceEUR(line.price_cents * line.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Pricing Breakdown */}
            <div className="mt-5 border-t border-white/[0.08] pt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-semibold text-foreground">
                  {formatPriceEUR(subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between text-muted-foreground">
                <span className="flex items-center gap-1">
                  Delivery fee
                  <span className="text-[10px] text-emerald-400 font-semibold">(Farm Direct)</span>
                </span>
                <span className="font-semibold text-emerald-400">Free</span>
              </div>

              <div className="flex items-center justify-between text-muted-foreground text-xs">
                <span>Estimated Taxes & Platform Fee</span>
                <span>Included</span>
              </div>

              <div className="border-t border-white/[0.08] pt-3 flex items-center justify-between text-base">
                <span className="font-bold text-foreground">Total amount</span>
                <span className="font-display text-2xl font-extrabold text-emerald-400">
                  {formatPriceEUR(total)}
                </span>
              </div>
            </div>

            {/* Selected Method Badge */}
            <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs flex items-center justify-between">
              <span className="text-muted-foreground">Payment method:</span>
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                {activeTab === "card" && (
                  <>
                    <CreditCard size={14} className="text-emerald-400" />
                    Demo Card ({cardBrand.toUpperCase()})
                  </>
                )}
                {activeTab === "paypal" && (
                  <>
                    <span className="text-[#0070ba] font-black italic">P</span>
                    PayPal Sandbox
                  </>
                )}
                {activeTab === "instant" && (
                  <>
                    <Zap size={14} className="text-amber-400" />
                    1-Click Instant Demo
                  </>
                )}
              </span>
            </div>

            {/* Desktop Pay Button */}
            <div className="mt-6 hidden lg:block">
              <Button
                type="button"
                onClick={handlePaymentSubmit}
                size="lg"
                disabled={isProcessing || paymentSuccess}
                className="w-full gap-2 text-base font-bold shadow-glow"
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Processing secure payment...</span>
                  </>
                ) : paymentSuccess ? (
                  <>
                    <CheckCircle2 size={18} className="text-black" />
                    <span>Payment successful!</span>
                  </>
                ) : activeTab === "paypal" ? (
                  <span>Pay with PayPal Demo ({formatPriceEUR(total)})</span>
                ) : activeTab === "instant" ? (
                  <span>Place 1-Click Demo Order ({formatPriceEUR(total)})</span>
                ) : (
                  <>
                    <Lock size={16} />
                    <span>Pay {formatPriceEUR(total)} securely</span>
                  </>
                )}
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="mt-6 space-y-2 border-t border-white/[0.08] pt-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-emerald-400 shrink-0" />
                <span>Simulated demo payment &middot; No real money charged</span>
              </div>
              <div className="flex items-center gap-2">
                <Package size={15} className="text-emerald-400 shrink-0" />
                <span>Direct notification sent to local Karnataka farmers</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3D SECURE DEMO VERIFICATION MODAL */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setShowOtpModal(false)}
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#121914] p-6 shadow-soft-lg animate-toast-in">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-foreground">
                    Bank Verification
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    3D Secure 2.0 Demo Authentication
                  </p>
                </div>
              </div>
              <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-mono text-muted-foreground">
                Card ending 0341
              </span>
            </div>

            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-xs">
                <div className="flex justify-between py-1 text-muted-foreground">
                  <span>Merchant:</span>
                  <span className="font-semibold text-foreground">
                    Farm Connect Karnataka
                  </span>
                </div>
                <div className="flex justify-between py-1 text-muted-foreground">
                  <span>Amount:</span>
                  <span className="font-bold text-emerald-400">
                    {formatPriceEUR(total)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground mb-1">
                  Enter One-Time Password (OTP)
                </label>
                <input
                  type="text"
                  className="input text-center font-mono text-xl tracking-widest"
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  maxLength={6}
                  autoFocus
                />
                <p className="mt-1.5 text-[11px] text-muted-foreground text-center">
                  Demo hint: enter <strong className="text-emerald-400">123456</strong> to approve.
                </p>
                {otpError && (
                  <p className="mt-1 text-xs text-destructive text-center">
                    {otpError}
                  </p>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  className="flex-1"
                  onClick={() => setShowOtpModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="md"
                  disabled={isVerifyingOtp}
                  className="flex-1 font-bold"
                >
                  {isVerifyingOtp ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    "Authorize Payment"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
