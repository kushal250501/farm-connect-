import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isStripeConfigured, isSupabaseConfigured } from "@/lib/env";
import { sendNewOrderEmail, sendOrderConfirmedEmail } from "@/lib/email";
import type Stripe from "stripe";

export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !isStripeConfigured() || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  const rawBody = await request.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.order_id || session.client_reference_id;
    if (!orderId) {
      return NextResponse.json({ received: true });
    }

    const admin = createAdminClient();

    const { data: order } = await admin
      .from("orders")
      .select(
        "*, order_items:order_items(*, product:products(name), producer:producers(farm_name, profile_id))"
      )
      .eq("id", orderId)
      .maybeSingle();

    if (!order || order.status === "paid") {
      return NextResponse.json({ received: true });
    }

    await admin
      .from("orders")
      .update({
        status: "paid",
        stripe_payment_intent_id:
          typeof session.payment_intent === "string" ? session.payment_intent : null,
      })
      .eq("id", orderId);

    type Item = {
      product_id: string;
      producer_id: string;
      quantity: number;
      fulfillment_type: string;
      product: { name: string };
      producer: { farm_name: string; profile_id: string };
    };
    const items = (order as unknown as { order_items: Item[] }).order_items;

    for (const item of items) {
      await admin.rpc("decrement_stock", {
        p_product_id: item.product_id,
        p_qty: item.quantity,
      });
    }

    // Best-effort notifications — never block the webhook response on these.
    const { data: buyerProfile } = await admin
      .from("profiles")
      .select("email")
      .eq("id", order.buyer_id)
      .maybeSingle();

    if (buyerProfile?.email) {
      await sendOrderConfirmedEmail({
        to: buyerProfile.email,
        orderId: order.id,
        totalCents: order.total_cents,
        items: items.map((i) => ({ name: i.product.name, quantity: i.quantity })),
      });
    }

    const itemsByProducer = new Map<string, Item[]>();
    for (const item of items) {
      const arr = itemsByProducer.get(item.producer_id) ?? [];
      arr.push(item);
      itemsByProducer.set(item.producer_id, arr);
    }

    for (const [, producerItems] of itemsByProducer) {
      const farmer = producerItems[0].producer;
      const { data: farmerProfile } = await admin
        .from("profiles")
        .select("email")
        .eq("id", farmer.profile_id)
        .maybeSingle();
      if (farmerProfile?.email) {
        await sendNewOrderEmail({
          to: farmerProfile.email,
          farmName: farmer.farm_name,
          orderId: order.id,
          items: producerItems.map((i) => ({
            name: i.product.name,
            quantity: i.quantity,
            fulfillmentType: i.fulfillment_type,
          })),
        });
      }
    }
  }

  return NextResponse.json({ received: true });
}
