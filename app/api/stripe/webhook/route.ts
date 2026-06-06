import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe/client";
import { getStripeEnv } from "@/lib/stripe/env";
import {
  updateBusinessFromCheckoutSession,
  updateBusinessFromSubscription,
} from "@/lib/billing/stripe-sync";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

async function getSubscription(
  subscriptionId: string,
): Promise<Stripe.Subscription> {
  return getStripe().subscriptions.retrieve(subscriptionId);
}

async function handleEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      await updateBusinessFromCheckoutSession(session);

      if (typeof session.subscription === "string") {
        await updateBusinessFromSubscription(
          await getSubscription(session.subscription),
          session.metadata?.businessId,
        );
      }
      return;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      await updateBusinessFromSubscription(
        event.data.object as Stripe.Subscription,
      );
      return;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const stripeCustomerId =
        typeof invoice.customer === "string" ? invoice.customer : null;

      if (stripeCustomerId) {
        await prisma.business.updateMany({
          where: { stripeCustomerId },
          data: { billingUpdatedAt: new Date() },
        });
      }
      return;
    }
    default:
      return;
  }
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(
      await request.text(),
      signature,
      getStripeEnv().webhookSecret,
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    await handleEvent(event);
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: "Webhook could not be processed." },
      { status: 500 },
    );
  }
}
