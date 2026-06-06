import type { CalendarAppointment } from "@/lib/calendar/format";

type AppointmentCalendarData = {
  startsAt: Date;
  endsAt: Date;
  customerNote?: string | null;
  business: { name: string; timezone?: string | null };
  client?: { name: string | null } | null;
  service: { name: string };
  staff: { name: string };
};

export function toCalendarAppointment(
  appointment: AppointmentCalendarData,
): CalendarAppointment {
  return {
    businessName: appointment.business.name,
    customerName: appointment.client?.name ?? null,
    serviceName: appointment.service.name,
    staffName: appointment.staff.name,
    startsAt: appointment.startsAt,
    endsAt: appointment.endsAt,
    customerNote: appointment.customerNote,
    timeZone: appointment.business.timezone,
  };
}
