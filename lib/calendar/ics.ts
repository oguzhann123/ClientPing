import {
  calendarDescription,
  calendarTitle,
  formatCalendarDateTime,
  type CalendarAppointment,
} from "@/lib/calendar/format";

function escapeIcsText(value: string): string {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll(";", "\\;")
    .replaceAll(",", "\\,")
    .replaceAll("\n", "\\n");
}

export function buildIcsContent(appointment: CalendarAppointment): string {
  const now = formatCalendarDateTime(new Date());
  const uidSource = [
    appointment.businessName,
    appointment.serviceName,
    appointment.staffName,
    appointment.startsAt.toISOString(),
  ].join("-");
  const uid = Buffer.from(uidSource).toString("base64url");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ClientPing//Appointment//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}@clientping`,
    `DTSTAMP:${now}`,
    `DTSTART:${formatCalendarDateTime(appointment.startsAt)}`,
    `DTEND:${formatCalendarDateTime(appointment.endsAt)}`,
    `SUMMARY:${escapeIcsText(calendarTitle(appointment))}`,
    `DESCRIPTION:${escapeIcsText(calendarDescription(appointment))}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function icsFileName(appointment: CalendarAppointment): string {
  const datePart = appointment.startsAt.toISOString().slice(0, 10);
  const safeServiceName = appointment.serviceName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${datePart}-${safeServiceName || "appointment"}.ics`;
}
