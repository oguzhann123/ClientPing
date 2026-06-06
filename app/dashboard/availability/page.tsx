import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  BusinessHoursForm,
  StaffAvailabilityForm,
} from "@/components/dashboard/availability-forms";
import {
  formatMinuteOfDay,
  generateAvailableSlotMinutes,
} from "@/lib/availability/slots";
import { weekdays } from "@/lib/availability/weekdays";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { slotPreviewSchema } from "@/lib/validation/availability";

type SearchParams = {
  staffId?: string;
  serviceId?: string;
  weekday?: string;
};

type AvailabilityPageProps = {
  searchParams?: Promise<SearchParams>;
};

type DayValue = {
  weekday: number;
  isClosed?: boolean;
  isAvailable?: boolean;
  startMinute: number;
  endMinute: number;
};

function defaultBusinessHours(): DayValue[] {
  return weekdays.map(({ value }) => ({
    weekday: value,
    isClosed: value > 4,
    startMinute: 540,
    endMinute: 1020,
  }));
}

function defaultStaffAvailability(): DayValue[] {
  return weekdays.map(({ value }) => ({
    weekday: value,
    isAvailable: value <= 4,
    startMinute: 540,
    endMinute: 1020,
  }));
}

function mergeBusinessHours(savedHours: DayValue[]): DayValue[] {
  return defaultBusinessHours().map((defaultHour) => {
    const saved = savedHours.find((hour) => hour.weekday === defaultHour.weekday);

    return saved ?? defaultHour;
  });
}

function mergeStaffAvailability(savedAvailability: DayValue[]): DayValue[] {
  return defaultStaffAvailability().map((defaultAvailability) => {
    const saved = savedAvailability.find(
      (item) => item.weekday === defaultAvailability.weekday,
    );

    return saved ?? defaultAvailability;
  });
}

export default async function AvailabilityPage({
  searchParams,
}: AvailabilityPageProps) {
  const { user, business } = await requireBusiness();
  const params = (await searchParams) ?? {};
  const ownedBusiness = await prisma.business.findFirst({
    where: { id: business.id, ownerId: user.id },
    select: {
      bookingHours: {
        orderBy: { weekday: "asc" },
        select: {
          weekday: true,
          isClosed: true,
          startMinute: true,
          endMinute: true,
        },
      },
      staff: {
        orderBy: [{ isActive: "desc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          isActive: true,
          availability: {
            orderBy: { weekday: "asc" },
            select: {
              weekday: true,
              isAvailable: true,
              startMinute: true,
              endMinute: true,
            },
          },
        },
      },
      services: {
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          durationMinutes: true,
        },
      },
    },
  });

  if (!ownedBusiness) {
    return null;
  }

  const activeStaff = ownedBusiness.staff.filter((staff) => staff.isActive);
  const selectedStaff =
    activeStaff.find((staff) => staff.id === params.staffId) ?? activeStaff[0];
  const selectedService =
    ownedBusiness.services.find((service) => service.id === params.serviceId) ??
    ownedBusiness.services[0];
  const previewInput = slotPreviewSchema.safeParse({
    serviceId: selectedService?.id ?? "",
    staffId: selectedStaff?.id ?? "",
    weekday: params.weekday ?? "0",
    slotIntervalMinutes: 30,
  });
  const selectedWeekday = previewInput.success ? previewInput.data.weekday : 0;
  const businessHours = mergeBusinessHours(ownedBusiness.bookingHours);
  const staffAvailability = selectedStaff
    ? mergeStaffAvailability(selectedStaff.availability)
    : defaultStaffAvailability();
  const previewSlots =
    selectedStaff && selectedService && selectedStaff.isActive
      ? generateAvailableSlotMinutes({
          businessHour: {
            ...businessHours[selectedWeekday],
            isClosed: businessHours[selectedWeekday]?.isClosed ?? true,
          },
          staffAvailability: {
            ...staffAvailability[selectedWeekday],
            isAvailable:
              staffAvailability[selectedWeekday]?.isAvailable ?? false,
          },
          serviceDurationMinutes: selectedService.durationMinutes,
        })
      : [];

  return (
    <div className="space-y-6">
      <SectionHeading
        description="Set when the business is open, when staff work, and preview times customers could book later."
        title="Availability"
      />

      <Card>
        <h2 className="text-lg font-bold text-ink">Business booking hours</h2>
        <p className="mt-2 text-sm leading-6 text-[#5d665f]">
          These are the weekly hours customers can book inside later.
        </p>
        <div className="mt-5">
          <BusinessHoursForm hours={businessHours} />
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-ink">Staff availability</h2>
        {activeStaff.length === 0 ? (
          <EmptyState
            actionHref="/dashboard/staff"
            actionLabel="Add staff"
            description="Add an active staff member before setting working times."
            title="No active staff yet"
          />
        ) : (
          <div className="mt-5 space-y-5">
            <div className="flex flex-wrap gap-2">
              {activeStaff.map((staff) => (
                <ButtonLink
                  href={`/dashboard/availability?staffId=${staff.id}${
                    selectedService ? `&serviceId=${selectedService.id}` : ""
                  }&weekday=${selectedWeekday}`}
                  key={staff.id}
                  variant={staff.id === selectedStaff?.id ? "primary" : "secondary"}
                >
                  {staff.name}
                </ButtonLink>
              ))}
            </div>
            {selectedStaff ? (
              <StaffAvailabilityForm
                availability={staffAvailability}
                staffId={selectedStaff.id}
                staffName={selectedStaff.name}
              />
            ) : null}
          </div>
        )}
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-ink">Slot preview</h2>
        <p className="mt-2 text-sm leading-6 text-[#5d665f]">
          This previews possible start times only. Existing appointments are not
          considered yet.
        </p>

        {activeStaff.length === 0 || ownedBusiness.services.length === 0 ? (
          <EmptyState
            description="Add at least one active staff member and one active service before previewing slots."
            title="Preview needs staff and services"
          />
        ) : (
          <>
            <form
              action="/dashboard/availability"
              className="mt-5 grid gap-4 md:grid-cols-4"
            >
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
                  {ownedBusiness.services.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name} ({service.durationMinutes} min)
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
                  defaultValue={selectedStaff?.id}
                  id="staffId"
                  name="staffId"
                >
                  {activeStaff.map((staff) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-ink" htmlFor="weekday">
                  Day
                </label>
                <select
                  className="mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
                  defaultValue={String(selectedWeekday)}
                  id="weekday"
                  name="weekday"
                >
                  {weekdays.map((day) => (
                    <option key={day.value} value={day.value}>
                      {day.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <Button type="submit" variant="secondary">
                  Preview slots
                </Button>
              </div>
            </form>

            <div className="mt-5">
              {previewSlots.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {previewSlots.map((slot) => (
                    <span
                      className="rounded-full bg-mint px-3 py-2 text-sm font-semibold text-leaf"
                      key={slot}
                    >
                      {formatMinuteOfDay(slot)}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="rounded-md bg-paper p-4 text-sm text-[#5d665f]">
                  No slots for this service, staff member, and day.
                </p>
              )}
            </div>
          </>
        )}
      </Card>

      <p className="text-sm text-[#5d665f]">
        Need to change staff or services first?{" "}
        <Link className="font-semibold text-leaf" href="/dashboard/services">
          Manage services
        </Link>
      </p>
    </div>
  );
}
