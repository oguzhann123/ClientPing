import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { requireBusiness } from "@/lib/auth/guards";

export default async function BookingPageSettingsPage() {
  const { business } = await requireBusiness();

  return (
    <div className="space-y-6">
      <SectionHeading
        description="The booking link should be the first thing an owner can find and share."
        title="Booking Page"
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <Card>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Badge tone="green">Demo link</Badge>
              <h2 className="mt-4 text-xl font-bold text-ink">
                clientping.app/{business.bookingSlug}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#5d665f]">
                Share this link on Instagram, WhatsApp, Google Business Profile,
                or your website.
              </p>
            </div>
            <ButtonLink href="/" variant="secondary">
              Preview
            </ButtonLink>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-ink">Customer sees</h2>
          <ul className="mt-4 space-y-3 text-sm text-[#5d665f]">
            <li>Choose a service</li>
            <li>Choose a staff member</li>
            <li>Pick an available time</li>
            <li>Enter name and phone number</li>
          </ul>
        </Card>
      </div>
      <EmptyState
        description="The public booking form is scheduled for Phase 6. This page only frames where owners will manage and share the link."
        title="Public booking is not live yet"
      />
    </div>
  );
}
