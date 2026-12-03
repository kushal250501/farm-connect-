import "server-only";
import { Resend } from "resend";
import { formatPriceEUR } from "@/lib/utils";

function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

async function send(to: string, subject: string, html: string) {
  if (!isEmailConfigured()) {
    console.log(`[email skipped — RESEND_API_KEY not set] to=${to} subject="${subject}"`);
    return;
  }
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to,
      subject,
      html,
    });
  } catch (err) {
    // Never let a failed notification email break the order flow.
    console.error("Failed to send email:", err);
  }
}

export async function sendOrderConfirmedEmail(params: {
  to: string;
  orderId: string;
  totalCents: number;
  items: { name: string; quantity: number }[];
}) {
  const itemsHtml = params.items
    .map((i) => `<li>${i.quantity} × ${i.name}</li>`)
    .join("");
  await send(
    params.to,
    "Your farm-connect order is confirmed",
    `<h1>Thanks for your order!</h1>
     <p>Order <strong>${params.orderId.slice(0, 8)}</strong> — ${formatPriceEUR(params.totalCents)}</p>
     <ul>${itemsHtml}</ul>`
  );
}

export async function sendNewOrderEmail(params: {
  to: string;
  farmName: string;
  orderId: string;
  items: { name: string; quantity: number; fulfillmentType: string }[];
}) {
  const itemsHtml = params.items
    .map((i) => `<li>${i.quantity} × ${i.name} (${i.fulfillmentType})</li>`)
    .join("");
  await send(
    params.to,
    "New order on farm-connect",
    `<h1>You've got a new order!</h1>
     <p>Order <strong>${params.orderId.slice(0, 8)}</strong> for ${params.farmName}</p>
     <ul>${itemsHtml}</ul>
     <p>Log in to your dashboard to prepare it.</p>`
  );
}

export async function sendOrderCancelledEmail(params: {
  to: string;
  orderId: string;
  totalCents: number;
}) {
  await send(
    params.to,
    "Order cancelled — refund on the way",
    `<h1>Your order has been cancelled</h1>
     <p>Order <strong>${params.orderId.slice(0, 8)}</strong> — ${formatPriceEUR(params.totalCents)} refunded.</p>`
  );
}

export async function sendOrderCancelledFarmerEmail(params: {
  to: string;
  orderId: string;
}) {
  await send(
    params.to,
    "An order was cancelled",
    `<h1>An order has been cancelled by the buyer</h1>
     <p>Order <strong>${params.orderId.slice(0, 8)}</strong> — no action needed, stock has been restored automatically.</p>`
  );
}
