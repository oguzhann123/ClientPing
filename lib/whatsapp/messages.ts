import { formatMinuteOfDay } from "@/lib/availability/slots";
import { formatDateTimeInTimeZone } from "@/lib/time/datetime";
import { defaultBusinessTimezone } from "@/lib/time/timezones";

type BookingConfirmationInput = {
  businessName: string;
  customerName: string;
  serviceName: string;
  staffName: string;
  startsAt: Date;
  timeZone?: string;
};

export function formatAppointmentDateTime(
  date: Date,
  timeZone = defaultBusinessTimezone,
): string {
  return formatDateTimeInTimeZone(date, timeZone);
}

export function buildBookingConfirmationMessage({
  businessName,
  customerName,
  serviceName,
  staffName,
  startsAt,
  timeZone,
}: BookingConfirmationInput): string {
  return [
    `Hi ${customerName}, your appointment at ${businessName} is confirmed.`,
    `Service: ${serviceName}`,
    `Staff: ${staffName}`,
    `Time: ${formatAppointmentDateTime(startsAt, timeZone)}`,
  ].join("\n");
}

export function buildBookingConfirmationTemplatePayload({
  ...input
}: BookingConfirmationInput & {
  to: string;
  providerTemplateName: string;
  language: string;
}) {
  return buildAppointmentTemplatePayload(input);
}

export function buildAppointmentTemplatePayload({
  to,
  providerTemplateName,
  language,
  businessName,
  customerName,
  serviceName,
  staffName,
  startsAt,
  timeZone,
}: BookingConfirmationInput & {
  to: string;
  providerTemplateName: string;
  language: string;
}) {
  return {
    messaging_product: "whatsapp",
    to,
    type: "template",
    template: {
      name: providerTemplateName,
      language: { code: language },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: customerName },
            { type: "text", text: businessName },
            { type: "text", text: serviceName },
            { type: "text", text: staffName },
            { type: "text", text: formatAppointmentDateTime(startsAt, timeZone) },
          ],
        },
      ],
    },
  };
}

export function previewMinuteRange(startMinute: number, endMinute: number): string {
  return `${formatMinuteOfDay(startMinute)}-${formatMinuteOfDay(endMinute)}`;
}
