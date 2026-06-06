export type CalendarAppointment = {
  businessName: string;
  customerName?: string | null;
  serviceName: string;
  staffName: string;
  startsAt: Date;
  endsAt: Date;
  customerNote?: string | null;
  timeZone?: string | null;
};

export function formatCalendarDateTime(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

export function calendarTitle(appointment: CalendarAppointment): string {
  return `${appointment.serviceName} at ${appointment.businessName}`;
}

export function calendarDescription(
  appointment: CalendarAppointment,
): string {
  const lines = [
    `Business: ${appointment.businessName}`,
    `Service: ${appointment.serviceName}`,
    `Staff: ${appointment.staffName}`,
  ];

  if (appointment.customerName) {
    lines.push(`Customer: ${appointment.customerName}`);
  }

  if (appointment.customerNote) {
    lines.push(`Note: ${appointment.customerNote}`);
  }

  if (appointment.timeZone) {
    lines.push(`Timezone: ${appointment.timeZone}`);
  }

  return lines.join("\n");
}
