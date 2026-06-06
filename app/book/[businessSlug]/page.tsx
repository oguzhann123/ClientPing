import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PublicBookingForm } from "@/components/booking/public-booking-form";
import { projectWeekdayFromDateValue } from "@/lib/booking/dates";
import {
  filterBookedSlotMinutes,
  formatMinuteOfDay,
  generateAvailableSlotMinutes,
} from "@/lib/availability/slots";
import { prisma } from "@/lib/prisma";
import {
  dateValueAndMinuteToUtcDateInTimeZone,
  dayBoundsInTimeZone,
  minuteOfDayInTimeZone,
  todayDateValueInTimeZone,
  tomorrowDateValueInTimeZone,
} from "@/lib/time/datetime";
import { publicBookingSelectionSchema } from "@/lib/validation/booking";

type PublicBookingPageProps = {
  params: Promise<{ businessSlug: string }>;
  searchParams?: Promise<{
    serviceId?: string;
    staffId?: string;
    date?: string;
  }>;
};

type SlotOption = {
  value: string;
  label: string;
};

function formatPrice(priceCents: number | null, currency: string): string {
  if (priceCents === null) {
    return "";
  }

  return new Intl.NumberFormat("en", {
    currency,
    style: "currency",
  }).format(priceCents / 100);
}

export default async function PublicBookingPage({
  params,
  searchParams,
}: PublicBookingPageProps) {
  const { businessSlug } = await params;
  const rawSearchParams = (await searchParams) ?? {};
  const business = await prisma.business.findUnique({
    where: { bookingSlug: businessSlug },
    select: {
      id: true,
      name: true,
      phone: true,
      bookingSlug: true,
      timezone: true,
      bookingHours: {
        select: {
          weekday: true,
          isClosed: true,
          startMinute: true,
          endMinute: true,
        },
      },
      services: {
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          description: true,
          durationMinutes: true,
          priceCents: true,
          currency: true,
          staff: {
            where: { staff: { isActive: true } },
            orderBy: { staff: { name: "asc" } },
            select: {
              staff: {
                select: {
                  id: true,
                  name: true,
                  availability: {
                    select: {
                      weekday: true,
                      isAvailable: true,
                      startMinute: true,
                      endMinute: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!business) {
    return (
      <main className="min-h-screen bg-paper px-4 py-10">
        <div className="mx-auto max-w-xl">
          <Card>
            <h1 className="text-2xl font-bold text-ink">Booking page not found</h1>
            <p className="mt-3 text-sm leading-6 text-[#5d665f]">
              Check the link with the business and try again.
            </p>
            <Link className="mt-5 inline-block font-semibold text-leaf" href="/">
              Go to ClientPing
            </Link>
          </Card>
        </div>
      </main>
    );
  }

  const selection = publicBookingSelectionSchema.safeParse(rawSearchParams);
  const selectedDate = selection.success
    ? selection.data.date ?? tomorrowDateValueInTimeZone(business.timezone)
    : tomorrowDateValueInTimeZone(business.timezone);
  const weekday = projectWeekdayFromDateValue(selectedDate);

  const selectedService =
    business.services.find(
      (service) => selection.success && service.id === selection.data.serviceId,
    ) ?? business.services[0];
  const assignedStaff = selectedService?.staff.map(({ staff }) => staff) ?? [];
  const selectedStaffId =
    selection.success && selection.data.staffId ? selection.data.staffId : "any";
  const staffForPreview =
    selectedStaffId === "any"
      ? assignedStaff
      : assignedStaff.filter((staff) => staff.id === selectedStaffId);
  const dayBounds = dayBoundsInTimeZone(selectedDate, business.timezone);
  const businessHour =
    business.bookingHours.find((hour) => hour.weekday === weekday) ?? null;
  const appointments =
    dayBounds
      ? await prisma.appointment.findMany({
          where: {
            businessId: business.id,
            staffId: { in: staffForPreview.map((staff) => staff.id) },
            status: { not: "CANCELED" },
            startsAt: { lt: dayBounds.end },
            endsAt: { gt: dayBounds.start },
          },
          select: {
            staffId: true,
            startsAt: true,
            endsAt: true,
          },
        })
      : [];
  const now = new Date();
  const slotOptions: SlotOption[] =
    selectedService && weekday !== null
      ? staffForPreview.flatMap((staff) => {
          const staffAvailability =
            staff.availability.find(
              (availability) => availability.weekday === weekday,
            ) ?? null;
          const staffAppointments = appointments.filter(
            (appointment) => appointment.staffId === staff.id,
          );
          const slots = generateAvailableSlotMinutes({
            businessHour,
            staffAvailability,
            serviceDurationMinutes: selectedService.durationMinutes,
          });
          const availableSlots = filterBookedSlotMinutes(
            slots,
            selectedService.durationMinutes,
            staffAppointments.map((appointment) => ({
              startsAtMinute: minuteOfDayInTimeZone(
                appointment.startsAt,
                business.timezone,
              ),
              endsAtMinute: minuteOfDayInTimeZone(
                appointment.endsAt,
                business.timezone,
              ),
            })),
          ).filter((slot) => {
            const startsAt = dateValueAndMinuteToUtcDateInTimeZone({
              dateValue: selectedDate,
              minute: slot,
              timeZone: business.timezone,
            });

            return startsAt ? startsAt > now : false;
          });

          return availableSlots.map((slot) => ({
            value: `${staff.id}:${slot}`,
            label:
              selectedStaffId === "any"
                ? `${formatMinuteOfDay(slot)} with ${staff.name}`
                : formatMinuteOfDay(slot),
          }));
        })
      : [];
  const uniqueSlotOptions = Array.from(
    new Map(slotOptions.map((slot) => [slot.value, slot])).values(),
  ).sort((first, second) => first.label.localeCompare(second.label));

  return (
    <main className="min-h-screen bg-paper px-4 py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <Link className="text-sm font-semibold text-leaf" href="/">
            ClientPing
          </Link>
          <h1 className="mt-3 text-3xl font-bold text-ink">{business.name}</h1>
          <p className="mt-2 text-sm text-[#5d665f]">
            Choose a service, staff member, and available time.
          </p>
        </div>

        {business.services.length === 0 ? (
          <Card>
            <h2 className="text-lg font-bold text-ink">No services available</h2>
            <p className="mt-2 text-sm leading-6 text-[#5d665f]">
              This business has not published active services yet.
            </p>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
            <Card>
              <form className="space-y-4" method="get">
                <div>
                  <label className="text-sm font-semibold text-ink" htmlFor="serviceId">
                    Service
                  </label>
                  <select
                    className="mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
                    defaultValue={selectedService?.id}
                    id="serviceId"
                    name="serviceId"
                  >
                    {business.services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} ({service.durationMinutes} min)
                        {service.priceCents === null
                          ? ""
                          : ` - ${formatPrice(service.priceCents, service.currency)}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-ink" htmlFor="staffId">
                    Staff
                  </label>
                  <select
                    className="mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
                    defaultValue={selectedStaffId}
                    id="staffId"
                    name="staffId"
                  >
                    <option value="any">Any available</option>
                    {assignedStaff.map((staff) => (
                      <option key={staff.id} value={staff.id}>
                        {staff.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-ink" htmlFor="date">
                    Date
                  </label>
                  <input
                    className="mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
                    defaultValue={selectedDate}
                    id="date"
                    min={todayDateValueInTimeZone(business.timezone)}
                    name="date"
                    required
                    type="date"
                  />
                </div>
                <Button type="submit" variant="secondary">
                  Show times
                </Button>
              </form>
            </Card>

            <Card>
              <h2 className="text-lg font-bold text-ink">Confirm booking</h2>
              <p className="mt-2 text-sm leading-6 text-[#5d665f]">
                {selectedService
                  ? `${selectedService.name}, ${selectedService.durationMinutes} minutes`
                  : "Choose a service first."}
              </p>
              <div className="mt-5">
                {selectedService && assignedStaff.length > 0 ? (
                  <PublicBookingForm
                    businessSlug={business.bookingSlug}
                    date={selectedDate}
                    serviceId={selectedService.id}
                    slots={uniqueSlotOptions}
                  />
                ) : (
                  <p className="rounded-md bg-paper p-4 text-sm text-[#5d665f]">
                    No active staff are assigned to this service yet.
                  </p>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
