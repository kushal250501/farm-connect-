import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe/server";
import { isStripeConfigured, isSupabaseConfigured } from "@/lib/env";
import {
  sendOrderCancelledEmail,
  sendOrderCancelledFarmerEmail,
} from "@/lib/email";

export async function POST(
  request: Request,
  context: RouteContext<"/api/orders/[id]/cancel">
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Not configured." }, { status: 503 });
  }

  const { id: orderId } = await context.params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  const admin = createAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select(
      "*, order_items:order_items(*, product:products(name), producer:producers(profile_id))"
    )
    .eq("id", orderId)
    .maybeSingle();

  if (!order || order.buyer_id !== user.id) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  if (order.status !== "paid") {
    return NextResponse.json(
      { error: "This order can no longer be cancelled." },
      { status: 400 }
    );
  }

  if (isStripeConfigured() && order.stripe_payment_intent_id) {
    try {
      const stripe = getStripe();
      await stripe.refunds.create({
        payment_intent: order.stripe_payment_intent_id,
      });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? `Refund failed: ${err.message}`
              : "Refund failed.",
        },
        { status: 500 }
      );
    }
  }

  await admin.from("orders").update({ status: "cancelled" }).eq("id", orderId);

  type Item = {
    product_id: string;
    quantity: number;
    producer: { profile_id: string };
  };
  const items = (order as unknown as { order_items: Item[] }).order_items;

  for (const item of items) {
    await admin.rpc("increment_stock", {
      p_product_id: item.product_id,
      p_qty: item.quantity,
      p_reason: "cancellation_restock",
    });
  }

  const { data: buyerProfile } = await admin
    .from("profiles")
    .select("email")
    .eq("id", order.buyer_id)
    .maybeSingle();
  if (buyerProfile?.email) {
    await sendOrderCancelledEmail({
      to: buyerProfile.email,
      orderId: order.id,
      totalCents: order.total_cents,
    });
  }

  const farmerProfileIds = [
    ...new Set(items.map((i) => i.producer.profile_id)),
  ];
  for (const profileId of farmerProfileIds) {
    const { data: farmerProfile } = await admin
      .from("profiles")
      .select("email")
      .eq("id", profileId)
      .maybeSingle();
    if (farmerProfile?.email) {
      await sendOrderCancelledFarmerEmail({
        to: farmerProfile.email,
        orderId: order.id,
      });
    }
  }

  return NextResponse.json({ success: true });
}
