import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";

function fromUnixTime(value: number | null | undefined): Date | null {
  return typeof value === "number" ? new Date(value * 1000) : null;
}

function getPriceId(subscription: Stripe.Subscription): string | null {
  return subscription.items.data[0]?.price.id ?? null;
}

function getCurrentPeriodEnd(subscription: Stripe.Subscription): Date | null {
  return fromUnixTime(subscription.items.data[0]?.current_period_end);
}

async function findBusinessForStripeUpdate({
  businessId,
  stripeCustomerId,
  stripeSubscriptionId,
}: {
  businessId?: string | null;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
}): Promise<{ id: string } | null> {
  if (businessId) {
    return prisma.business.findFirst({
      where: {
        id: businessId,
        AND: [
          { OR: [{ stripeCustomerId: null }, { stripeCustomerId }] },
          { OR: [{ stripeSubscriptionId: null }, { stripeSubscriptionId }] },
        ],
      },
      select: { id: true },
    });
  }

  const subscriptionMatch = await prisma.business.findUnique({
    where: { stripeSubscriptionId },
    select: { id: true },
  });

  if (subscriptionMatch) {
    return subscriptionMatch;
  }

  return prisma.business.findUnique({
    where: { stripeCustomerId },
    select: { id: true },
  });
}

export async function updateBusinessFromSubscription(
  subscription: Stripe.Subscription,
  metadataBusinessId?: string | null,
): Promise<void> {
  const stripeCustomerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;

  const businessId = metadataBusinessId ?? subscription.metadata.businessId;
  const business = await findBusinessForStripeUpdate({
    businessId,
    stripeCustomerId,
    stripeSubscriptionId: subscription.id,
  });

  if (!business) {
    return;
  }

  const data = {
    stripeCustomerId,
    stripeSubscriptionId: subscription.id,
    stripePriceId: getPriceId(subscription),
    subscriptionStatus: subscription.status,
    currentPeriodEndsAt: getCurrentPeriodEnd(subscription),
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    billingUpdatedAt: new Date(),
  };

  await prisma.business.update({
    where: { id: business.id },
    data,
  });
}

export async function updateBusinessFromCheckoutSession(
  session: Stripe.Checkout.Session,
): Promise<void> {
  const businessId = session.metadata?.businessId;
  const stripeCustomerId =
    typeof session.customer === "string" ? session.customer : null;
  const stripeSubscriptionId =
    typeof session.subscription === "string" ? session.subscription : null;

  if (!businessId || !stripeCustomerId) {
    return;
  }

  await prisma.business.updateMany({
    where: {
      id: businessId,
      AND: [
        { OR: [{ stripeCustomerId: null }, { stripeCustomerId }] },
        ...(stripeSubscriptionId
          ? [{ OR: [{ stripeSubscriptionId: null }, { stripeSubscriptionId }] }]
          : []),
      ],
    },
    data: {
      stripeCustomerId,
      stripeSubscriptionId,
      billingUpdatedAt: new Date(),
    },
  });
}
