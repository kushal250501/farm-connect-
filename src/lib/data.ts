import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import type { Producer, ProductWithProducer, Order, OrderItem } from "@/types/domain";

// All read functions return an empty result (rather than throwing) when
// Supabase isn't configured yet, so pages can render their empty states
// instead of crashing during initial local setup.

export async function getProducers(): Promise<Producer[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("producers")
    .select("*")
    .order("farm_name");
  return data ?? [];
}

export async function getProducerById(id: string): Promise<Producer | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("producers")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return data ?? null;
}

export async function getProducerByProfileId(
  profileId: string
): Promise<Producer | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("producers")
    .select("*")
    .eq("profile_id", profileId)
    .maybeSingle();
  return data ?? null;
}

function normalizeProductCategory(raw: any): ProductWithProducer | null {
  if (!raw) return null;
  // Strictly filter out beer as requested
  if (raw.category === "beer") return null;

  let category: "fruit" | "vegetables" | "drinks" = "fruit";
  if (raw.category === "vegetables" || raw.category === "jam") {
    category = "vegetables";
  } else if (raw.category === "drinks" || raw.category === "syrup") {
    category = "drinks";
  } else if (raw.category === "fruit") {
    category = "fruit";
  } else {
    // legacy items (cheese, bread, flowers, honey) are excluded from the new catalog
    return null;
  }

  return {
    ...raw,
    category,
  } as ProductWithProducer;
}

export async function getAllProducts(): Promise<ProductWithProducer[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, producer:producers(*)")
    .order("created_at", { ascending: false });
  if (!data) return [];
  return data
    .map(normalizeProductCategory)
    .filter((p): p is ProductWithProducer => p !== null);
}

export async function getProductById(
  id: string
): Promise<ProductWithProducer | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, producer:producers(*)")
    .eq("id", id)
    .maybeSingle();
  return normalizeProductCategory(data);
}

export async function getSeasonalProducts(
  limit = 8
): Promise<ProductWithProducer[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, producer:producers(*)")
    .eq("is_seasonal", true)
    .order("created_at", { ascending: false })
    .limit(limit * 2);
  if (!data) return [];
  return data
    .map(normalizeProductCategory)
    .filter((p): p is ProductWithProducer => p !== null)
    .slice(0, limit);
}

export async function getLocalSpecialtyProducts(): Promise<
  ProductWithProducer[]
> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, producer:producers(*)")
    .eq("is_local_specialty", true)
    .order("created_at", { ascending: false });
  if (!data) return [];
  return data
    .map(normalizeProductCategory)
    .filter((p): p is ProductWithProducer => p !== null);
}

export async function getOrderBySessionId(
  sessionId: string
): Promise<(Order & { order_items: (OrderItem & { product: { name: string } })[] }) | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("*, order_items:order_items(*, product:products(name))")
    .eq("stripe_checkout_session_id", sessionId)
    .maybeSingle();
  return (data as unknown as Order & {
    order_items: (OrderItem & { product: { name: string } })[];
  }) ?? null;
}

export async function getOrdersForBuyer(buyerId: string) {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("*, order_items:order_items(*, product:products(name, photo_url))")
    .eq("buyer_id", buyerId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getIncomingOrderItemsForProducer(producerId: string) {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("order_items")
    .select("*, product:products(name, photo_url), order:orders(status, created_at)")
    .eq("producer_id", producerId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getStockMovementsForProducer(producerId: string, limit = 20) {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("stock_movements")
    .select("*, product:products(name)")
    .eq("producer_id", producerId)
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getProducerStats(producerId: string) {
  if (!isSupabaseConfigured()) {
    return {
      totalRevenueCents: 0,
      orderCount: 0,
      topProducts: [] as { name: string; unitsSold: number }[],
      dailyOrderCounts: [] as { date: string; count: number }[],
    };
  }
  const supabase = await createClient();
  const { data: items } = await supabase
    .from("order_items")
    .select(
      "order_id, quantity, unit_price_cents, created_at, product:products(name), order:orders(status)"
    )
    .eq("producer_id", producerId);

  const relevant = (
    (items ?? []) as unknown as {
      order_id: string;
      quantity: number;
      unit_price_cents: number;
      created_at: string;
      product: { name: string };
      order: { status: string } | null;
    }[]
  ).filter((i) => i.order?.status === "paid" || i.order?.status === "fulfilled");

  const totalRevenueCents = relevant.reduce(
    (sum, i) => sum + i.unit_price_cents * i.quantity,
    0
  );

  const productTotals = new Map<string, number>();
  for (const i of relevant) {
    productTotals.set(
      i.product.name,
      (productTotals.get(i.product.name) ?? 0) + i.quantity
    );
  }
  const topProducts = Array.from(productTotals.entries())
    .map(([name, unitsSold]) => ({ name, unitsSold }))
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, 5);

  const dayBuckets = new Map<string, number>();
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    dayBuckets.set(d.toISOString().slice(0, 10), 0);
  }
  for (const i of relevant) {
    const day = i.created_at.slice(0, 10);
    if (dayBuckets.has(day)) {
      dayBuckets.set(day, (dayBuckets.get(day) ?? 0) + 1);
    }
  }
  const dailyOrderCounts = Array.from(dayBuckets.entries()).map(
    ([date, count]) => ({ date, count })
  );

  const orderCount = new Set(relevant.map((i) => i.order_id)).size;

  return {
    totalRevenueCents,
    orderCount,
    topProducts,
    dailyOrderCounts,
  };
}

export async function getProductsByProducer(
  producerId: string
): Promise<ProductWithProducer[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*, producer:producers(*)")
    .eq("producer_id", producerId)
    .order("name");
  return (data as unknown as ProductWithProducer[]) ?? [];
}
