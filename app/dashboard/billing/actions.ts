"use server";

import { redirect } from "next/navigation";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe/client";
import { getStripeEnv } from "@/lib/stripe/env";

async function getOwnedBusiness() {
  const { user, business } = await requireBusiness();
  const fullBusiness = await prisma.business.findFirst({
    where: { id: business.id, ownerId: user.id },
    select: {
      id: true,
      name: true,
      stripeCustomerId: true,
      stripeSubscriptionId: true,
      subscriptionStatus: true,
      trialEndsAt: true,
      owner: { select: { email: true } },
    },
  });

  if (!fullBusiness) {
    redirect("/sign-in");
  }

  return { user, business: fullBusiness };
}

export async function startCheckoutAction(): Promise<void> {
  const { user, business } = await getOwnedBusiness();
  const stripe = getStripe();
  const { appUrl, priceId } = getStripeEnv();

  let stripeCustomerId = business.stripeCustomerId;

  if (
    stripeCustomerId &&
    business.stripeSubscriptionId &&
    (business.subscriptionStatus === "active" ||
      business.subscriptionStatus === "trialing")
  ) {
    redirect("/dashboard/billing?checkout=already-active");
  }

  if (!stripeCustomerId) {
    const customer = await stripe.customers.create({
      email: business.owner.email,
      name: business.name,
      metadata: {
        userId: user.id,
        businessId: business.id,
      },
    });

    stripeCustomerId = customer.id;

    await prisma.business.update({
      where: { id: business.id },
      data: {
        stripeCustomerId,
        billingUpdatedAt: new Date(),
      },
    });
  }

  const trialEnd = business.trialEndsAt;
  const trialEndSeconds = Math.floor(trialEnd.getTime() / 1000);
  const nowSeconds = Math.floor(Date.now() / 1000);

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: stripeCustomerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard/billing?checkout=success`,
    cancel_url: `${appUrl}/dashboard/billing?checkout=cancelled`,
    subscription_data: {
      metadata: {
        userId: user.id,
        businessId: business.id,
      },
      ...(trialEndSeconds > nowSeconds ? { trial_end: trialEndSeconds } : {}),
    },
    metadata: {
      userId: user.id,
      businessId: business.id,
    },
  });

  if (!session.url) {
    redirect("/dashboard/billing?checkout=unavailable");
  }

  redirect(session.url);
}

export async function openBillingPortalAction(): Promise<void> {
  const { business } = await getOwnedBusiness();

  if (!business.stripeCustomerId) {
    redirect("/dashboard/billing?portal=missing-customer");
  }

  const { appUrl } = getStripeEnv();
  const session = await getStripe().billingPortal.sessions.create({
    customer: business.stripeCustomerId,
    return_url: `${appUrl}/dashboard/billing`,
  });

  redirect(session.url);
}
