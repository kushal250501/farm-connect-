"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatPriceEUR } from "@/lib/utils";
import Button from "@/components/ui/Button";
import type { Order, OrderItem } from "@/types/domain";

type OrderWithItems = Order & {
  order_items: (OrderItem & { product: { name: string } })[];
};

export default function SuccessClient({
  order,
  sessionId,
}: {
  order: OrderWithItems | null;
  sessionId: string;
}) {
  const clear = useCartStore((s) => s.clear);
  const router = useRouter();
  const pending = order?.status === "pending";

  useEffect(() => {
    clear();
  }, [clear]);

  useEffect(() => {
    if (!pending) return;
    const interval = setInterval(() => router.refresh(), 2000);
    return () => clearInterval(interval);
  }, [pending, router]);

  if (!sessionId || !order) {
    return (
      <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <p className="text-muted-foreground">
          We couldn&apos;t find that order.
        </p>
        <Link href="/marketplace" className="mt-6">
          <Button>Back to marketplace</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      {pending ? (
        <>
          <Loader2 size={40} className="animate-spin text-primary" />
          <h1 className="mt-4 font-display text-2xl font-semibold">
            Confirming your order...
          </h1>
          <p className="mt-1 text-muted-foreground">
            This usually takes a few seconds.
          </p>
        </>
      ) : (
        <>
          <CheckCircle2 size={44} className="text-secondary" />
          <h1 className="mt-4 font-display text-2xl font-semibold">
            Order confirmed!
          </h1>
          <p className="mt-1 text-muted-foreground">
            Your producers have been notified.
          </p>

          <div className="mt-6 w-full rounded-2xl border border-border bg-card p-4 text-left">
            {order.order_items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-1 text-sm"
              >
                <span>
                  {item.quantity} × {item.product.name}
                </span>
                <span className="capitalize text-muted-foreground">
                  {item.fulfillment_type}
                </span>
              </div>
            ))}
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 font-semibold">
              <span>Total</span>
              <span>{formatPriceEUR(order.total_cents)}</span>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <Link href="/orders">
              <Button variant="outline">View my orders</Button>
            </Link>
            <Link href="/marketplace">
              <Button>Keep browsing</Button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
