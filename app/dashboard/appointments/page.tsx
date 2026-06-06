import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  cancelAppointmentAction,
  completeAppointmentAction,
  noShowAppointmentAction,
  reconfirmAppointmentAction,
  sendWhatsAppConfirmationAction,
} from "@/app/dashboard/appointments/actions";
import { requireBusiness } from "@/lib/auth/guards";
import { toCalendarAppointment } from "@/lib/calendar/appointment";
import { buildGoogleCalendarUrl } from "@/lib/calendar/google-links";
import {
  getBusinessAppointments,
  normalizeAppointmentFilter,
} from "@/lib/dashboard/appointments";
import { formatDateTimeInTimeZone } from "@/lib/time/datetime";
import { isWhatsAppCloudApiConfigured } from "@/lib/whatsapp/env";
import { buildWhatsAppLink } from "@/lib/whatsapp/links";
import { buildBookingConfirmationMessage } from "@/lib/whatsapp/messages";

type AppointmentsPageProps = {
  searchParams?: Promise<{ filter?: string; whatsapp?: string }>;
};

const filters = [
  { label: "Upcoming", value: "upcoming" },
  { label: "Past", value: "past" },
  { label: "Canceled", value: "canceled" },
  { label: "All", value: "all" },
] as const;

const messageLabels = {
  BOOKING_CONFIRMATION: "Confirmation",
  APPOINTMENT_REMINDER_24H: "24h reminder",
  APPOINTMENT_REMINDER_2H: "2h reminder",
  BOOKING_CANCELED: "Canceled",
} as const;

function messageStatusTone(status: string): "green" | "amber" | "gray" | "blue" {
  if (status === "SENT") {
    return "green";
  }

  if (status === "FAILED") {
    return "amber";
  }

  if (status === "SKIPPED") {
    return "gray";
  }

  return "blue";
}

function statusTone(status: string): "green" | "amber" | "gray" | "blue" {
  if (status === "CONFIRMED") {
    return "green";
  }

  if (status === "CANCELED") {
    return "gray";
  }

  if (status === "NO_SHOW") {
    return "amber";
  }

  return "blue";
}

export default async function AppointmentsPage({
  searchParams,
}: AppointmentsPageProps) {
  const { business } = await requireBusiness();
  const params = (await searchParams) ?? {};
  const activeFilter = normalizeAppointmentFilter(params.filter);
  const apiConfigured = isWhatsAppCloudApiConfigured();
  const appointments = await getBusinessAppointments({
    businessId: business.id,
    filter: activeFilter,
  });

  return (
    <div className="space-y-6">
      <SectionHeading
        description="Review customer bookings and keep simple appointment status up to date."
        title="Appointments"
      />

      {params.whatsapp === "sent" ? (
        <Card className="border-leaf bg-mint">
          <p className="text-sm font-semibold text-ink">
            WhatsApp confirmation sent.
          </p>
        </Card>
      ) : null}
      {params.whatsapp === "failed" ? (
        <Card>
          <p className="text-sm font-semibold text-ink">
            WhatsApp confirmation could not be sent. Use the fallback button.
          </p>
        </Card>
      ) : null}
      {params.whatsapp === "not-configured" ? (
        <Card>
          <p className="text-sm font-semibold text-ink">
            WhatsApp API is not configured. Use the fallback button.
          </p>
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <ButtonLink
            href={`/dashboard/appointments?filter=${filter.value}`}
            key={filter.value}
            variant={activeFilter === filter.value ? "primary" : "secondary"}
          >
            {filter.label}
          </ButtonLink>
        ))}
      </div>

      {appointments.length === 0 ? (
        <EmptyState
          description="Appointments created from the public booking page will appear here."
          title="No appointments found"
        />
      ) : (
        <div className="space-y-4">
          {appointments.map((appointment) => (
            <Card key={appointment.id}>
              {(() => {
                const confirmationTemplate =
                  appointment.business.messageTemplates[0];
                const whatsappLink = buildWhatsAppLink({
                  phone: appointment.client.phone,
                  message: buildBookingConfirmationMessage({
                    businessName: appointment.business.name,
                    customerName: appointment.client.name,
                    serviceName: appointment.service.name,
                    staffName: appointment.staff.name,
                    startsAt: appointment.startsAt,
                    timeZone: business.timezone,
                  }),
                });
                const calendarAppointment = toCalendarAppointment(appointment);

                return (
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-lg font-bold text-ink">
                          {appointment.client.name}
                        </h2>
                        <Badge tone={statusTone(appointment.status)}>
                          {appointment.status.replaceAll("_", " ")}
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm text-[#5d665f]">
                        {appointment.client.phone}
                      </p>
                      <div className="mt-4 grid gap-2 text-sm text-[#5d665f] md:grid-cols-2">
                        <p>
                          <span className="font-semibold text-ink">
                            Service:
                          </span>{" "}
                          {appointment.service.name}
                        </p>
                        <p>
                          <span className="font-semibold text-ink">
                            Staff:
                          </span>{" "}
                          {appointment.staff.name}
                        </p>
                        <p>
                          <span className="font-semibold text-ink">Time:</span>{" "}
                          {formatDateTimeInTimeZone(
                            appointment.startsAt,
                            business.timezone,
                          )}
                        </p>
                        <p>
                          <span className="font-semibold text-ink">Ends:</span>{" "}
                          {formatDateTimeInTimeZone(
                            appointment.endsAt,
                            business.timezone,
                          )}
                        </p>
                      </div>
                      {appointment.customerNote ? (
                        <p className="mt-4 rounded-md bg-paper p-3 text-sm text-[#5d665f]">
                          {appointment.customerNote}
                        </p>
                      ) : null}
                      {appointment.messageLogs.length > 0 ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {appointment.messageLogs.map((messageLog) => (
                            <Badge
                              key={`${messageLog.type}-${messageLog.scheduledFor.toISOString()}`}
                              tone={messageStatusTone(messageLog.status)}
                            >
                              {messageLabels[messageLog.type]}:{" "}
                              {messageLog.status.toLowerCase()}
                            </Badge>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      {whatsappLink ? (
                        <ButtonLink
                          href={whatsappLink}
                          target="_blank"
                          variant="secondary"
                        >
                          Open WhatsApp
                        </ButtonLink>
                      ) : (
                        <span className="inline-flex min-h-11 items-center rounded-md bg-paper px-4 py-2 text-sm font-semibold text-[#5d665f]">
                          WhatsApp unavailable
                        </span>
                      )}
                      {apiConfigured && confirmationTemplate ? (
                        <form action={sendWhatsAppConfirmationAction}>
                          <input
                            name="appointmentId"
                            type="hidden"
                            value={appointment.id}
                          />
                          <Button type="submit" variant="secondary">
                            Send confirmation
                          </Button>
                        </form>
                      ) : (
                        <span className="inline-flex min-h-11 items-center rounded-md bg-paper px-4 py-2 text-sm font-semibold text-[#5d665f]">
                          API send not ready
                        </span>
                      )}
                      <ButtonLink
                        href={buildGoogleCalendarUrl(calendarAppointment)}
                        target="_blank"
                        variant="secondary"
                      >
                        Add to Google Calendar
                      </ButtonLink>
                      <ButtonLink
                        href={`/api/calendar/appointment/${appointment.id}/ics`}
                        variant="secondary"
                      >
                        Download .ics
                      </ButtonLink>
                      {appointment.status === "CONFIRMED" ? (
                        <>
                          <form action={completeAppointmentAction}>
                            <input
                              name="appointmentId"
                              type="hidden"
                              value={appointment.id}
                            />
                            <Button type="submit" variant="secondary">
                              Complete
                            </Button>
                          </form>
                          <form action={noShowAppointmentAction}>
                            <input
                              name="appointmentId"
                              type="hidden"
                              value={appointment.id}
                            />
                            <Button type="submit" variant="secondary">
                              No-show
                            </Button>
                          </form>
                          <form action={cancelAppointmentAction}>
                            <input
                              name="appointmentId"
                              type="hidden"
                              value={appointment.id}
                            />
                            <Button type="submit" variant="secondary">
                              Cancel
                            </Button>
                          </form>
                        </>
                      ) : null}
                      {appointment.status === "CANCELED" ? (
                        <form action={reconfirmAppointmentAction}>
                          <input
                            name="appointmentId"
                            type="hidden"
                            value={appointment.id}
                          />
                          <Button type="submit" variant="secondary">
                            Reconfirm
                          </Button>
                        </form>
                      ) : null}
                    </div>
                  </div>
                );
              })()}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
