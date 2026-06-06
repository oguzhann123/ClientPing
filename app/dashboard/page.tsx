import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { StatCard } from "@/components/ui/stat-card";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import {
  dayBoundsInTimeZone,
  formatDateTimeInTimeZone,
  todayDateValueInTimeZone,
} from "@/lib/time/datetime";

function statusTone(status: string): "green" | "amber" | "gray" | "blue" {
  if (status === "CONFIRMED") {
    return "green";
  }

  if (status === "NO_SHOW") {
    return "amber";
  }

  if (status === "CANCELED") {
    return "gray";
  }

  return "blue";
}

export default async function DashboardPage() {
  const { user, business } = await requireBusiness();
  const todayBounds = dayBoundsInTimeZone(
    todayDateValueInTimeZone(business.timezone),
    business.timezone,
  );
  const now = new Date();
  const [
    activeStaffCount,
    activeServiceCount,
    configuredBookingHourCount,
    staffWithAvailabilityCount,
    upcomingAppointmentCount,
    noShowCount,
    todaysAppointments,
    recentBookings,
  ] = await Promise.all([
    prisma.staff.count({
      where: {
        businessId: business.id,
        business: { ownerId: user.id },
        isActive: true,
      },
    }),
    prisma.service.count({
      where: {
        businessId: business.id,
        business: { ownerId: user.id },
        isActive: true,
      },
    }),
    prisma.businessBookingHour.count({
      where: { businessId: business.id, business: { ownerId: user.id } },
    }),
    prisma.staff.count({
      where: {
        businessId: business.id,
        business: { ownerId: user.id },
        isActive: true,
        availability: { some: {} },
      },
    }),
    prisma.appointment.count({
      where: {
        businessId: business.id,
        business: { ownerId: user.id },
        status: "CONFIRMED",
        startsAt: { gte: now },
      },
    }),
    prisma.appointment.count({
      where: {
        businessId: business.id,
        business: { ownerId: user.id },
        status: "NO_SHOW",
      },
    }),
    prisma.appointment.findMany({
      where: {
        businessId: business.id,
        business: { ownerId: user.id },
        status: { not: "CANCELED" },
        startsAt: todayBounds
          ? { gte: todayBounds.start, lt: todayBounds.end }
          : { gte: now, lt: now },
      },
      orderBy: { startsAt: "asc" },
      take: 6,
      include: {
        client: { select: { name: true } },
        service: { select: { name: true } },
        staff: { select: { name: true } },
      },
    }),
    prisma.appointment.findMany({
      where: {
        businessId: business.id,
        business: { ownerId: user.id },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        client: { select: { name: true } },
        service: { select: { name: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <SectionHeading
        description="A simple view of bookings, setup, and customer activity."
        title="Today at a glance"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          badge="Live"
          detail="Share this link with customers to collect bookings."
          label="Booking link"
          value={`clientping.app/${business.bookingSlug}`}
        />
        <StatCard
          detail="Confirmed public bookings from customers."
          label="Upcoming bookings"
          value={String(upcomingAppointmentCount)}
        />
        <StatCard
          detail="Marked no-show in the appointment list."
          label="No-shows"
          value={String(noShowCount)}
        />
        <StatCard
          detail={`${staffWithAvailabilityCount} active staff have weekly times saved.`}
          label="Booking hours"
          value={configuredBookingHourCount === 7 ? "Set" : "Not set"}
        />
        <StatCard
          detail="Add staff and connect them to services before public booking."
          label="Active staff"
          value={String(activeStaffCount)}
        />
        <StatCard
          detail="Services customers can choose from your booking link."
          label="Active services"
          value={String(activeServiceCount)}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-ink">
                Today&apos;s appointments
              </h2>
              <p className="text-sm text-[#657069]">
                Confirmed bookings scheduled for today.
              </p>
            </div>
            <ButtonLink href="/dashboard/appointments" variant="secondary">
              View all
            </ButtonLink>
          </div>
          {todaysAppointments.length === 0 ? (
            <p className="mt-5 rounded-md bg-paper p-4 text-sm text-[#5d665f]">
              No appointments today.
            </p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="text-[#68716b]">
                  <tr className="border-b border-line">
                    <th className="py-3 font-semibold">Time</th>
                    <th className="py-3 font-semibold">Client</th>
                    <th className="py-3 font-semibold">Service</th>
                    <th className="py-3 font-semibold">Staff</th>
                    <th className="py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {todaysAppointments.map((appointment) => (
                    <tr className="border-b border-line" key={appointment.id}>
                      <td className="py-3 font-semibold">
                        {formatDateTimeInTimeZone(
                          appointment.startsAt,
                          business.timezone,
                        )}
                      </td>
                      <td className="py-3">{appointment.client.name}</td>
                      <td className="py-3">{appointment.service.name}</td>
                      <td className="py-3">{appointment.staff.name}</td>
                      <td className="py-3">
                        <Badge tone={statusTone(appointment.status)}>
                          {appointment.status.replaceAll("_", " ")}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-ink">Recent bookings</h2>
          {recentBookings.length === 0 ? (
            <p className="mt-4 rounded-md bg-paper p-4 text-sm text-[#5d665f]">
              New public bookings will appear here.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {recentBookings.map((appointment) => (
                <div
                  className="rounded-md border border-line p-3"
                  key={appointment.id}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-ink">
                      {appointment.client.name}
                    </p>
                    <Badge tone={statusTone(appointment.status)}>
                      {appointment.status.replaceAll("_", " ")}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-[#5d665f]">
                    {appointment.service.name} on{" "}
                    {formatDateTimeInTimeZone(
                      appointment.startsAt,
                      business.timezone,
                    )}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
