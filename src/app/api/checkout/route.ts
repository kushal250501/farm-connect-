import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe/server";
import { isStripeConfigured, isSupabaseConfigured } from "@/lib/env";
import type { FulfillmentType } from "@/types/domain";

interface CheckoutLine {
  product_id: string;
  quantity: number;
}

interface CheckoutBody {
  lines: CheckoutLine[];
  fulfillmentByProducer: Record<string, { type: FulfillmentType; notes: string }>;
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase isn't configured yet. See README.md for setup steps." },
      { status: 503 }
    );
  }
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Payments aren't configured yet. Add your Stripe test keys to .env.local." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in to check out." }, { status: 401 });
  }

  const body = (await request.json()) as CheckoutBody;
  if (!body.lines?.length) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const admin = createAdminClient();

  // Re-fetch authoritative prices/stock server-side — never trust client-supplied prices.
  const productIds = body.lines.map((l) => l.product_id);
  const { data: products, error: productsError } = await admin
    .from("products")
    .select("*")
    .in("id", productIds);

  if (productsError || !products || products.length !== productIds.length) {
    return NextResponse.json({ error: "Some products are no longer available." }, { status: 400 });
  }

  const productById = new Map(products.map((p) => [p.id, p]));

  for (const line of body.lines) {
    const product = productById.get(line.product_id);
    if (!product || product.stock_quantity < line.quantity) {
      return NextResponse.json(
        { error: `Not enough stock for "${product?.name ?? "a product"}".` },
        { status: 400 }
      );
    }
    const fulfillment = body.fulfillmentByProducer[product.producer_id];
    if (!fulfillment?.type) {
      return NextResponse.json(
        { error: "Choose pickup or delivery for every producer." },
        { status: 400 }
      );
    }
  }

  const totalCents = body.lines.reduce((sum, line) => {
    const product = productById.get(line.product_id)!;
    return sum + product.price_cents * line.quantity;
  }, 0);

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({ buyer_id: user.id, status: "pending", total_cents: totalCents })
    .select()
    .single();

  if (orderError || !order) {
    return NextResponse.json({ error: "Couldn't create your order." }, { status: 500 });
  }

  const orderItemsPayload = body.lines.map((line) => {
    const product = productById.get(line.product_id)!;
    const fulfillment = body.fulfillmentByProducer[product.producer_id];
    return {
      order_id: order.id,
      product_id: product.id,
      producer_id: product.producer_id,
      quantity: line.quantity,
      unit_price_cents: product.price_cents,
      fulfillment_type: fulfillment.type,
      fulfillment_notes: fulfillment.notes || null,
    };
  });

  const { error: itemsError } = await admin
    .from("order_items")
    .insert(orderItemsPayload);

  if (itemsError) {
    return NextResponse.json({ error: "Couldn't save your order items." }, { status: 500 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      client_reference_id: order.id,
      metadata: { order_id: order.id },
      line_items: orderItemsPayload.map((item) => {
        const product = productById.get(item.product_id)!;
        return {
          quantity: item.quantity,
          price_data: {
            currency: "eur",
            unit_amount: item.unit_price_cents,
            product_data: { name: product.name },
          },
        };
      }),
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/cart`,
    });

    await admin
      .from("orders")
      .update({ stripe_checkout_session_id: session.id })
      .eq("id", order.id);

    return NextResponse.json({ url: session.url });
  } catch {
    await admin.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    return NextResponse.json({ error: "Couldn't start checkout with Stripe." }, { status: 500 });
  }
}
