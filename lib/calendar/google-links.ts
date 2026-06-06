import {
  calendarDescription,
  calendarTitle,
  formatCalendarDateTime,
  type CalendarAppointment,
} from "@/lib/calendar/format";

export function buildGoogleCalendarUrl(
  appointment: CalendarAppointment,
): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: calendarTitle(appointment),
    dates: `${formatCalendarDateTime(appointment.startsAt)}/${formatCalendarDateTime(
      appointment.endsAt,
    )}`,
    details: calendarDescription(appointment),
  });

  if (appointment.timeZone) {
    params.set("ctz", appointment.timeZone);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
