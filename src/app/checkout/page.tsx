"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import Button from "@/components/ui/Button";

export default function CheckoutPage() {
  const router = useRouter();
  const lines = useCartStore((s) => s.lines);
  const fulfillmentByProducer = useCartStore((s) => s.fulfillmentByProducer);
  const supabaseConfigured = isSupabaseConfigured();
  const [error, setError] = useState<string | null>(
    supabaseConfigured ? null : "Supabase isn't configured yet — see README.md for setup steps."
  );
  const started = useRef(false);

  useEffect(() => {
    if (started.current || !supabaseConfigured) return;
    if (lines.length === 0) {
      router.replace("/cart");
      return;
    }
    started.current = true;

    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login?next=/cart");
        return;
      }

      try {
        const res = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lines: lines.map((l) => ({
              product_id: l.product_id,
              quantity: l.quantity,
            })),
            fulfillmentByProducer,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Checkout failed.");
        window.location.href = data.url;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Checkout failed.");
      }
    })();
  }, [lines, fulfillmentByProducer, router, supabaseConfigured]);

  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      {error ? (
        <>
          <p className="rounded-xl bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </p>
          <Link href="/cart" className="mt-6">
            <Button variant="outline">Back to cart</Button>
          </Link>
        </>
      ) : (
        <>
          <Loader2 size={28} className="animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">
            Taking you to secure checkout...
          </p>
        </>
      )}
    </div>
  );
}
