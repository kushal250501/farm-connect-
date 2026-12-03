import "server-only";
import Stripe from "stripe";

let stripeInstance: Stripe | null = null;

// Lazily constructed so importing this module never throws when the key is
// missing — callers should check isStripeConfigured() first and show a
// friendly "payments not configured" state instead.
export function getStripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }
  if (!stripeInstance) {
    stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeInstance;
}
