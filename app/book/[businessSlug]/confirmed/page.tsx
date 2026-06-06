import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toCalendarAppointment } from "@/lib/calendar/appointment";
import { buildGoogleCalendarUrl } from "@/lib/calendar/google-links";
import { prisma } from "@/lib/prisma";
import { formatDateTimeInTimeZone } from "@/lib/time/datetime";

type BookingConfirmedPageProps = {
  params: Promise<{ businessSlug: string }>;
  searchParams?: Promise<{ token?: string }>;
};

function encodePublicTokenPathSegment(token: string): string {
  return encodeURIComponent(token).replaceAll("_", "%5F");
}

export default async function BookingConfirmedPage({
  params,
  searchParams,
}: BookingConfirmedPageProps) {
  const { businessSlug } = await params;
  const token = (await searchParams)?.token;
  const appointment = token
    ? await prisma.appointment.findFirst({
        where: {
          publicToken: token,
          business: { bookingSlug: businessSlug },
        },
        select: {
          startsAt: true,
          endsAt: true,
          customerNote: true,
          publicToken: true,
          business: { select: { name: true, bookingSlug: true, timezone: true } },
          client: { select: { name: true } },
          service: { select: { name: true } },
          staff: { select: { name: true } },
        },
      })
    : null;
  const calendarAppointment = appointment
    ? toCalendarAppointment(appointment)
    : null;
  const publicIcsHref = appointment?.publicToken
    ? `/api/calendar/public/${encodePublicTokenPathSegment(appointment.publicToken)}/ics`
    : null;

  return (
    <main className="min-h-screen bg-paper px-4 py-10">
      <div className="mx-auto max-w-xl">
        <Card>
          {appointment ? (
            <>
              <p className="text-sm font-semibold text-leaf">
                Booking confirmed
              </p>
              <h1 className="mt-3 text-2xl font-bold text-ink">
                {appointment.business.name}
              </h1>
              <div className="mt-5 space-y-3 text-sm text-[#5d665f]">
                <p>
                  <span className="font-semibold text-ink">Service:</span>{" "}
                  {appointment.service.name}
                </p>
                <p>
                  <span className="font-semibold text-ink">Staff:</span>{" "}
                  {appointment.staff.name}
                </p>
                <p>
                  <span className="font-semibold text-ink">Time:</span>{" "}
                  {formatDateTimeInTimeZone(
                    appointment.startsAt,
                    appointment.business.timezone,
                  )}
                </p>
                <p>
                  <span className="font-semibold text-ink">Name:</span>{" "}
                  {appointment.client.name}
                </p>
              </div>
              {calendarAppointment ? (
                <div className="mt-6 flex flex-wrap gap-2">
                  <ButtonLink
                    href={buildGoogleCalendarUrl(calendarAppointment)}
                    target="_blank"
                    variant="secondary"
                  >
                    Add to Google Calendar
                  </ButtonLink>
                  {publicIcsHref ? (
                    <ButtonLink href={publicIcsHref} variant="secondary">
                      Download .ics
                    </ButtonLink>
                  ) : null}
                </div>
              ) : null}
              <p className="mt-5 rounded-md bg-paper p-3 text-sm text-[#5d665f]">
                The business may contact you on WhatsApp about this appointment.
              </p>
              <Link
                className="mt-6 inline-block font-semibold text-leaf"
                href={`/book/${appointment.business.bookingSlug}`}
              >
                Book another appointment
              </Link>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-ink">
                Booking confirmation not found
              </h1>
              <p className="mt-3 text-sm leading-6 text-[#5d665f]">
                If you just booked, check the booking link and try again.
              </p>
              <Link
                className="mt-6 inline-block font-semibold text-leaf"
                href={`/book/${businessSlug}`}
              >
                Back to booking page
              </Link>
            </>
          )}
        </Card>
      </div>
    </main>
  );
}
