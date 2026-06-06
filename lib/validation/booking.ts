import { z } from "zod";
import { normalizePhoneToE164, phoneValidationMessage } from "@/lib/phone/normalize";

const idSchema = z.string().trim().min(1, "Missing booking detail.");

export const publicBookingSelectionSchema = z.object({
  serviceId: idSchema.optional(),
  staffId: z.string().trim().min(1).optional(),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date.")
    .optional(),
});

export const createPublicBookingSchema = z.object({
  businessSlug: z
    .string()
    .trim()
    .min(3, "Invalid booking link.")
    .max(48, "Invalid booking link.")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid booking link."),
  serviceId: idSchema,
  staffSlot: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]+:\d+$/, "Choose a valid time."),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  customerName: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(100, "Use a shorter name."),
  customerPhoneCountry: z.unknown(),
  customerPhone: z.unknown(),
  customerNote: z
    .string()
    .trim()
    .max(500, "Use a shorter note.")
    .transform((value) => (value.length > 0 ? value : null)),
}).transform((value, context) => {
  const customerPhone = normalizePhoneToE164({
    value: value.customerPhone,
    country: value.customerPhoneCountry,
  });

  if (!customerPhone) {
    context.addIssue({
      code: "custom",
      message: phoneValidationMessage,
      path: ["customerPhone"],
    });
  }

  return {
    businessSlug: value.businessSlug,
    serviceId: value.serviceId,
    staffSlot: value.staffSlot,
    date: value.date,
    customerName: value.customerName,
    customerPhone: customerPhone ?? "",
    customerNote: value.customerNote,
  };
});
