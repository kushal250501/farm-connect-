import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, Euro, Package, ShoppingBasket } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getIncomingOrderItemsForProducer,
  getProducerByProfileId,
  getProducerStats,
  getProductsByProducer,
} from "@/lib/data";
import { formatPriceEUR } from "@/lib/utils";
import Button from "@/components/ui/Button";
import OrdersChart from "@/components/dashboard/RevenueChart";

export default async function DashboardOverviewPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const producer = await getProducerByProfileId(user.id);
  if (!producer) {
    return (
      <p className="text-muted-foreground">
        We couldn&apos;t find a farm profile for your account.
      </p>
    );
  }

  const [products, incomingItems, stats] = await Promise.all([
    getProductsByProducer(producer.id),
    getIncomingOrderItemsForProducer(producer.id),
    getProducerStats(producer.id),
  ]);

  const lowStock = products.filter((p) => p.stock_quantity <= 3 && p.stock_quantity > 0);
  const outOfStock = products.filter((p) => p.stock_quantity === 0);
  const pendingOrders = (
    incomingItems as unknown as { order: { status: string } }[]
  ).filter((i) => i.order?.status === "paid");

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">
        Welcome back, {producer.farm_name}
      </h1>
      <p className="mt-1 text-muted-foreground">
        Here&apos;s how your business is doing.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Euro}
          label="Total revenue"
          value={formatPriceEUR(stats.totalRevenueCents)}
        />
        <StatCard icon={ShoppingBasket} label="Orders" value={String(stats.orderCount)} />
        <StatCard
          icon={Package}
          label="Active products"
          value={String(products.length)}
          href="/dashboard/products"
        />
        <StatCard
          icon={AlertTriangle}
          label="Low / out of stock"
          value={String(lowStock.length + outOfStock.length)}
          href="/dashboard/products"
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 font-display text-lg font-semibold">
            Orders, last 7 days
          </h2>
          <OrdersChart data={stats.dailyOrderCounts} />
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="mb-4 font-display text-lg font-semibold">
            Top products
          </h2>
          {stats.topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No sales yet — they&apos;ll show up here once buyers order.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {stats.topProducts.map((p, i) => (
                <li key={p.name} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                      {i + 1}
                    </span>
                    {p.name}
                  </span>
                  <span className="text-muted-foreground">{p.unitsSold} sold</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {pendingOrders.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-accent/40 bg-accent/10 p-4">
          <p className="text-sm">
            You have <strong>{pendingOrders.length}</strong> order
            {pendingOrders.length === 1 ? "" : "s"} waiting to be fulfilled.
          </p>
          <Link href="/dashboard/orders">
            <Button size="sm" variant="outline">
              View orders
            </Button>
          </Link>
        </div>
      )}

      <div className="mt-8">
        <Link href="/dashboard/products/new">
          <Button>Add a new product</Button>
        </Link>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Package;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <>
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon size={16} />
      </span>
      <p className="mt-3 font-display text-2xl font-semibold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-soft"
      >
        {content}
      </Link>
    );
  }

  return <div className="rounded-2xl border border-border bg-card p-5">{content}</div>;
}
