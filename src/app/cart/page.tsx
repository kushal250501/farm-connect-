"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatPriceEUR, cn } from "@/lib/utils";
import Button from "@/components/ui/Button";
import type { FulfillmentType } from "@/types/domain";

export default function CartPage() {
  const lines = useCartStore((s) => s.lines);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const fulfillmentByProducer = useCartStore((s) => s.fulfillmentByProducer);
  const setFulfillment = useCartStore((s) => s.setFulfillment);

  const groups = useMemo(() => {
    const map = new Map<string, typeof lines>();
    for (const line of lines) {
      const arr = map.get(line.producer_id) ?? [];
      arr.push(line);
      map.set(line.producer_id, arr);
    }
    return Array.from(map.entries());
  }, [lines]);

  const total = lines.reduce((sum, l) => sum + l.price_cents * l.quantity, 0);
  const allFulfillmentSet = groups.every(
    ([producerId]) => fulfillmentByProducer[producerId]?.type
  );

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <ShoppingBag size={40} className="text-muted-foreground" />
        <h1 className="mt-4 font-display text-2xl font-semibold">
          Your cart is empty
        </h1>
        <p className="mt-1 text-muted-foreground">
          Browse the marketplace to find something fresh.
        </p>
        <Link href="/marketplace" className="mt-6">
          <Button size="lg">Browse the marketplace</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_320px] lg:px-8">
      <div>
        <h1 className="mb-6 font-display text-3xl font-semibold">Your cart</h1>

        {groups.map(([producerId, items]) => (
          <div key={producerId} className="mb-6 rounded-2xl border border-border p-4">
            <h2 className="mb-3 font-display font-semibold">
              {items[0].producer_name}
            </h2>

            <div className="flex flex-col gap-3">
              {items.map((line) => (
                <div key={line.product_id} className="flex items-center gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                    {line.photo_url && (
                      <Image
                        src={line.photo_url}
                        alt={line.name}
                        fill
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{line.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatPriceEUR(line.price_cents)} / {line.unit}
                    </p>
                  </div>
                  <div className="flex items-center rounded-full border border-border">
                    <button
                      className="flex h-8 w-8 items-center justify-center"
                      onClick={() => setQuantity(line.product_id, line.quantity - 1)}
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-6 text-center text-sm">{line.quantity}</span>
                    <button
                      className="flex h-8 w-8 items-center justify-center"
                      onClick={() => setQuantity(line.product_id, line.quantity + 1)}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(line.product_id)}
                    className="text-muted-foreground hover:text-destructive"
                    aria-label={`Remove ${line.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-border pt-3">
              <p className="mb-2 text-sm font-medium">
                How would you like to get this from {items[0].producer_name}?
              </p>
              <div className="flex gap-2">
                {(["pickup", "delivery"] as FulfillmentType[]).map((type) => (
                  <button
                    key={type}
                    onClick={() =>
                      setFulfillment(producerId, {
                        type,
                        notes: fulfillmentByProducer[producerId]?.notes ?? "",
                      })
                    }
                    className={cn(
                      "rounded-full px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                      fulfillmentByProducer[producerId]?.type === type
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/70"
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <textarea
                placeholder="Notes for the producer (e.g. preferred pickup time, delivery address)..."
                value={fulfillmentByProducer[producerId]?.notes ?? ""}
                onChange={(e) =>
                  setFulfillment(producerId, {
                    type: fulfillmentByProducer[producerId]?.type ?? "pickup",
                    notes: e.target.value,
                  })
                }
                className="input mt-3 min-h-16"
              />
            </div>
          </div>
        ))}
      </div>

      <div className="h-fit rounded-2xl border border-border bg-card p-5">
        <h2 className="font-display text-lg font-semibold">Summary</h2>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-semibold">{formatPriceEUR(total)}</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Pickup or delivery arranged directly with each producer.
        </p>
        <Link href={allFulfillmentSet ? "/checkout" : "#"}>
          <Button
            size="lg"
            disabled={!allFulfillmentSet}
            className="mt-4 w-full"
          >
            Proceed to checkout
          </Button>
        </Link>
        {!allFulfillmentSet && (
          <p className="mt-2 text-xs text-destructive">
            Choose pickup or delivery for every producer above.
          </p>
        )}
      </div>
    </div>
  );
}
