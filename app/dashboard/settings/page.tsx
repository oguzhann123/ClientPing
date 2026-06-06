import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { BusinessPhoneForm } from "@/components/dashboard/business-phone-form";
import { Button } from "@/components/ui/button";
import { updateBusinessTimezoneAction } from "@/app/dashboard/settings/actions";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { businessTimezones } from "@/lib/time/timezones";
import { isWhatsAppCloudApiConfigured } from "@/lib/whatsapp/env";

const templateLabels = {
  BOOKING_CONFIRMATION: "Booking confirmation",
  APPOINTMENT_REMINDER_24H: "24h reminder",
  APPOINTMENT_REMINDER_2H: "2h reminder",
  BOOKING_CANCELED: "Canceled booking",
} as const;

export default async function SettingsPage() {
  const { user, business } = await requireBusiness();
  const settingsBusiness = await prisma.business.findFirst({
    where: { id: business.id, ownerId: user.id },
    select: {
      name: true,
      bookingSlug: true,
      phone: true,
      timezone: true,
      whatsappEnabled: true,
      whatsappPhoneNumberId: true,
      whatsappBusinessAccountId: true,
      whatsappConfiguredAt: true,
      messageTemplates: {
        select: {
          type: true,
          isActive: true,
          providerTemplateName: true,
        },
      },
    },
  });

  if (!settingsBusiness) {
    return null;
  }

  const apiConfigured = isWhatsAppCloudApiConfigured();
  const settings = [
    ["Business name", settingsBusiness.name],
    ["Booking link", `clientping.app/${settingsBusiness.bookingSlug}`],
    ["Business phone", settingsBusiness.phone],
    ["Business timezone", settingsBusiness.timezone],
    ["Calendar links", "Available"],
  ];

  return (
    <div className="space-y-6">
      <SectionHeading
        description="Plain business settings for bookings, reminders, and calendar links."
        title="Settings"
      />
      <Card>
        <div className="divide-y divide-line">
          {settings.map(([label, value]) => (
            <div
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between"
              key={label}
            >
              <p className="font-semibold text-ink">{label}</p>
              <p className="text-sm text-[#5d665f]">{value}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-ink">Business phone</h2>
        <p className="mt-2 text-sm leading-6 text-[#5d665f]">
          Used for your booking page and WhatsApp messages.
        </p>
        <BusinessPhoneForm phone={settingsBusiness.phone} />
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-ink">Business timezone</h2>
        <p className="mt-2 text-sm leading-6 text-[#5d665f]">
          Used for appointment times, reminders, and calendar links.
        </p>
        <form
          action={updateBusinessTimezoneAction}
          className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label className="text-sm font-semibold text-ink" htmlFor="timezone">
              Business timezone
            </label>
            <select
              className="mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
              defaultValue={settingsBusiness.timezone}
              id="timezone"
              name="timezone"
              required
            >
              {businessTimezones.map((timezone) => (
                <option key={timezone} value={timezone}>
                  {timezone}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" variant="secondary">
            Save timezone
          </Button>
        </form>
      </Card>

      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink">Google Calendar</h2>
            <p className="mt-2 text-sm leading-6 text-[#5d665f]">
              Customers and owners can add appointments to Google Calendar or
              download a calendar file from booking and appointment pages.
            </p>
          </div>
          <Badge tone="green">Calendar links available</Badge>
        </div>

        <div className="mt-5 divide-y divide-line">
          <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-ink">Customer confirmation</p>
            <p className="text-sm text-[#5d665f]">Google link and .ics file</p>
          </div>
          <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-ink">Owner appointments</p>
            <p className="text-sm text-[#5d665f]">Google link and .ics file</p>
          </div>
          <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-ink">Calendar sync</p>
            <p className="text-sm text-[#5d665f]">Not connected yet</p>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink">WhatsApp</h2>
            <p className="mt-2 text-sm leading-6 text-[#5d665f]">
              Use WhatsApp from appointment cards today. Automatic sending
              stays simple for shop owners.
            </p>
          </div>
          <Badge tone={apiConfigured ? "green" : "blue"}>
            {apiConfigured ? "Automatic sending ready" : "Manual fallback available"}
          </Badge>
        </div>

        <div className="mt-5 divide-y divide-line">
          <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-ink">Business WhatsApp phone</p>
            <p className="text-sm text-[#5d665f]">{settingsBusiness.phone}</p>
          </div>
          <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-ink">Automatic sending</p>
            <p className="text-sm text-[#5d665f]">
              {apiConfigured ? "Ready" : "Not ready yet"}
            </p>
          </div>
          <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-ink">Shop-owned sender</p>
            <p className="text-sm text-[#5d665f]">
              {settingsBusiness.whatsappBusinessAccountId
                ? "Connected"
                : "Not needed for MVP"}
            </p>
          </div>
          <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-ink">Last configured</p>
            <p className="text-sm text-[#5d665f]">
              {settingsBusiness.whatsappConfiguredAt
                ? new Intl.DateTimeFormat("en", {
                    dateStyle: "medium",
                    timeZone: "UTC",
                  }).format(settingsBusiness.whatsappConfiguredAt)
                : "Not set"}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-md border border-line bg-paper p-4">
          <h3 className="font-semibold text-ink">Templates</h3>
          <div className="mt-3 divide-y divide-line">
            {Object.entries(templateLabels).map(([type, label]) => {
              const template = settingsBusiness.messageTemplates.find(
                (item) => item.type === type,
              );
              const ready = Boolean(
                template?.isActive && template.providerTemplateName,
              );

              return (
                <div
                  className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
                  key={type}
                >
                  <p className="text-sm font-semibold text-ink">{label}</p>
                  <Badge tone={ready ? "green" : "gray"}>
                    {ready ? "Ready" : "Not configured"}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <EmptyState
        description="Manual WhatsApp links stay available. Automatic sending depends on configured templates."
        title="WhatsApp setup stays simple"
      />
    </div>
  );
}
