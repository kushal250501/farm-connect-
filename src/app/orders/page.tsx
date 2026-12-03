import Link from "next/link";
import { redirect } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getOrdersForBuyer } from "@/lib/data";
import Button from "@/components/ui/Button";
import OrderCard from "@/components/orders/OrderCard";

export default async function OrdersPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login?next=/orders");

  const orders = await getOrdersForBuyer(user.id);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-display text-3xl font-semibold">Your orders</h1>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border py-20 text-center">
          <PackageSearch size={32} className="text-muted-foreground" />
          <p className="mt-3 text-muted-foreground">No orders yet.</p>
          <Link href="/marketplace" className="mt-4">
            <Button>Browse the marketplace</Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order as never} />
          ))}
        </div>
      )}
    </div>
  );
}
