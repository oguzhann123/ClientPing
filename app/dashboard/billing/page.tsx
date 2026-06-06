import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  openBillingPortalAction,
  startCheckoutAction,
} from "@/app/dashboard/billing/actions";
import {
  getBillingStatusLabel,
  hasBusinessAccess,
} from "@/lib/billing/access";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

function formatDate(date: Date | null): string {
  if (!date) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function BillingPage() {
  const { user, business } = await requireBusiness();
  const billingBusiness = await prisma.business.findFirst({
    where: { id: business.id, ownerId: user.id },
    select: {
      trialEndsAt: true,
      stripeCustomerId: true,
      subscriptionStatus: true,
      currentPeriodEndsAt: true,
      cancelAtPeriodEnd: true,
    },
  });

  if (!billingBusiness) {
    return null;
  }

  const billingLabel = getBillingStatusLabel(billingBusiness);
  const hasAccess = hasBusinessAccess(billingBusiness);

  return (
    <div className="space-y-6">
      <SectionHeading
        description="One simple plan: 14-day free trial, then €29/month."
        title="Billing"
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <Badge tone={hasAccess ? "green" : "amber"}>{billingLabel}</Badge>
          <p className="mt-4 text-3xl font-bold text-ink">
            Pro — €29/month
          </p>
          <p className="mt-3 text-sm leading-6 text-[#5d665f]">
            Your trial ends on {formatDate(billingBusiness.trialEndsAt)}.
            {billingBusiness.currentPeriodEndsAt
              ? ` Current billing period ends on ${formatDate(
                  billingBusiness.currentPeriodEndsAt,
                )}.`
              : ""}
          </p>
          {billingBusiness.cancelAtPeriodEnd ? (
            <p className="mt-3 rounded-md bg-[#fff3cd] p-3 text-sm font-medium text-[#7a5a00]">
              Your subscription is set to cancel at the end of the current
              period.
            </p>
          ) : null}
        </Card>
        <Card>
          <h2 className="text-lg font-bold text-ink">Manage plan</h2>
          <p className="mt-2 text-sm leading-6 text-[#5d665f]">
            Start or manage the single ClientPing plan. Billing opens securely
            in Stripe.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <form action={startCheckoutAction}>
              <Button type="submit">Start subscription</Button>
            </form>
            {billingBusiness.stripeCustomerId ? (
              <form action={openBillingPortalAction}>
                <Button type="submit" variant="secondary">
                  Manage billing
                </Button>
              </form>
            ) : null}
          </div>
        </Card>
      </div>
      <Card>
        <h2 className="text-lg font-bold text-ink">Plan includes</h2>
        <ul className="mt-4 space-y-3 text-sm text-[#5d665f]">
          <li>Booking page</li>
          <li>Staff and services</li>
          <li>WhatsApp reminders</li>
          <li>Google Calendar links</li>
        </ul>
      </Card>
    </div>
  );
}
