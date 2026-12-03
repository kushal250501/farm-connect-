"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatDate, formatPriceEUR } from "@/lib/utils";
import { useToastStore } from "@/lib/toast-store";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import type { Order } from "@/types/domain";

const statusVariant = {
  pending: "outline",
  paid: "default",
  fulfilled: "secondary",
  cancelled: "outline",
} as const;

interface OrderItemView {
  id: string;
  quantity: number;
  fulfillment_type: string;
  product: { name: string; photo_url: string | null };
}

export default function OrderCard({
  order,
}: {
  order: Order & { order_items: OrderItemView[] };
}) {
  const router = useRouter();
  const showToast = useToastStore((s) => s.show);
  const [cancelling, setCancelling] = useState(false);

  async function handleCancel() {
    if (!confirm("Cancel this order? You'll be refunded in full.")) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Couldn't cancel this order.");
      showToast("Order cancelled and refunded", "success");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Couldn't cancel this order.",
        "error"
      );
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {formatDate(order.created_at)}
          </p>
          <p className="font-semibold">{formatPriceEUR(order.total_cents)}</p>
        </div>
        <Badge variant={statusVariant[order.status as keyof typeof statusVariant]}>
          {order.status}
        </Badge>
      </div>
      <div className="flex flex-col gap-2">
        {order.order_items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 text-sm">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-muted">
              {item.product.photo_url && (
                <Image
                  src={item.product.photo_url}
                  alt={item.product.name}
                  fill
                  className="object-cover"
                />
              )}
            </div>
            <span className="flex-1">
              {item.quantity} × {item.product.name}
            </span>
            <span className="capitalize text-muted-foreground">
              {item.fulfillment_type}
            </span>
          </div>
        ))}
      </div>

      {order.status === "paid" && (
        <div className="mt-4 border-t border-border pt-3">
          <Button
            variant="outline"
            size="sm"
            disabled={cancelling}
            onClick={handleCancel}
          >
            {cancelling ? "Cancelling..." : "Cancel order"}
          </Button>
        </div>
      )}
    </div>
  );
}
