export type BillingAccessBusiness = {
  trialEndsAt: Date | string | null;
  subscriptionStatus: string | null;
};

const allowedSubscriptionStatuses = new Set(["active", "trialing"]);

export function hasBusinessAccess(
  business: BillingAccessBusiness,
  now = new Date(),
): boolean {
  if (business.trialEndsAt && new Date(business.trialEndsAt) > now) {
    return true;
  }

  if (!business.subscriptionStatus) {
    return false;
  }

  return allowedSubscriptionStatuses.has(business.subscriptionStatus);
}

export function getBillingStatusLabel(
  business: BillingAccessBusiness,
  now = new Date(),
): string {
  if (business.trialEndsAt && new Date(business.trialEndsAt) > now) {
    return "Trial active";
  }

  if (business.subscriptionStatus === "active") {
    return "Subscription active";
  }

  if (business.subscriptionStatus === "trialing") {
    return "Stripe trial active";
  }

  if (!business.subscriptionStatus) {
    return "No subscription";
  }

  return business.subscriptionStatus.replaceAll("_", " ");
}
