"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckCircle2, PackageSearch } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import Badge from "@/components/ui/Badge";

interface IncomingItem {
  id: string;
  quantity: number;
  fulfillment_type: string;
  fulfillment_notes: string | null;
  fulfilled_at: string | null;
  created_at: string;
  product: { name: string; photo_url: string | null };
  order: { status: string; created_at: string };
}

export default function IncomingOrdersList({
  initialItems,
}: {
  initialItems: IncomingItem[];
}) {
  const [items, setItems] = useState(initialItems);

  async function markFulfilled(id: string) {
    const now = new Date().toISOString();
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, fulfilled_at: now } : i))
    );
    const supabase = createClient();
    await supabase.from("order_items").update({ fulfilled_at: now }).eq("id", id);
  }

  const relevant = items.filter((i) => i.order?.status === "paid" || i.order?.status === "fulfilled");

  if (relevant.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-border py-20 text-center">
        <PackageSearch size={32} className="text-muted-foreground" />
        <p className="mt-3 text-muted-foreground">No paid orders yet.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {relevant.map((item) => (
        <div
          key={item.id}
          className="flex flex-wrap items-center gap-3 rounded-2xl border border-border p-4"
        >
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-muted">
            {item.product.photo_url && (
              <Image
                src={item.product.photo_url}
                alt={item.product.name}
                fill
                className="object-cover"
              />
            )}
          </div>
          <div className="min-w-[160px] flex-1">
            <p className="font-semibold">
              {item.quantity} × {item.product.name}
            </p>
            <p className="text-xs text-muted-foreground">
              Ordered {formatDate(item.order.created_at)}
            </p>
          </div>
          <Badge variant="outline" className="capitalize">
            {item.fulfillment_type}
          </Badge>
          {item.fulfillment_notes && (
            <p className="w-full text-sm text-muted-foreground sm:w-auto sm:flex-1">
              &ldquo;{item.fulfillment_notes}&rdquo;
            </p>
          )}
          {item.fulfilled_at ? (
            <span className="flex items-center gap-1 text-sm font-medium text-secondary">
              <CheckCircle2 size={15} /> Fulfilled
            </span>
          ) : (
            <button
              onClick={() => markFulfilled(item.id)}
              className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Mark fulfilled
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
