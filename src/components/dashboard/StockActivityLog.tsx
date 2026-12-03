import { ArrowDown, ArrowUp } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { StockMovement } from "@/types/domain";

const reasonLabels: Record<StockMovement["reason"], string> = {
  manual_adjustment: "Manual adjustment",
  sale: "Sale",
  restock: "Restock",
  cancellation_restock: "Order cancelled",
};

export default function StockActivityLog({
  movements,
}: {
  movements: (StockMovement & { product: { name: string } })[];
}) {
  if (movements.length === 0) {
    return (
      <p className="rounded-2xl border border-border py-10 text-center text-sm text-muted-foreground">
        No stock activity yet.
      </p>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-border rounded-2xl border border-border">
      {movements.map((m) => (
        <div key={m.id} className="flex items-center gap-3 px-4 py-3 text-sm">
          <span
            className={
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full " +
              (m.change > 0
                ? "bg-secondary/10 text-secondary"
                : "bg-destructive/10 text-destructive")
            }
          >
            {m.change > 0 ? <ArrowUp size={13} /> : <ArrowDown size={13} />}
          </span>
          <div className="flex-1">
            <p className="font-medium">{m.product.name}</p>
            <p className="text-xs text-muted-foreground">
              {reasonLabels[m.reason]} · {formatDate(m.created_at)}
            </p>
          </div>
          <span
            className={
              "font-semibold " +
              (m.change > 0 ? "text-secondary" : "text-destructive")
            }
          >
            {m.change > 0 ? "+" : ""}
            {m.change}
          </span>
        </div>
      ))}
    </div>
  );
}
