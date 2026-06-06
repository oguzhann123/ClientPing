import Stripe from "stripe";
import { getStripeEnv } from "@/lib/stripe/env";

const globalForStripe = globalThis as unknown as {
  stripe?: Stripe;
};

export function getStripe(): Stripe {
  if (!globalForStripe.stripe) {
    globalForStripe.stripe = new Stripe(getStripeEnv().secretKey);
  }

  return globalForStripe.stripe;
}
