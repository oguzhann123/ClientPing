import { z } from "zod";
import {
  normalizeOptionalPhoneToE164,
  phoneValidationMessage,
} from "@/lib/phone/normalize";

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value.length > 0 ? value : null));

const idSchema = z.string().trim().min(1, "Missing record.");

const activeSchema = z.preprocess(
  (value) => value === "true" || value === "on" || value === true,
  z.boolean(),
);

const staffBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter the staff member's name.")
    .max(80, "Use a shorter staff name."),
  title: optionalText(80, "Use a shorter role or title."),
  phoneCountry: z.unknown(),
  phone: z.unknown(),
  email: optionalText(120, "Use a shorter email address.").refine(
    (value) => !value || z.email().safeParse(value).success,
    "Enter a valid email address.",
  ),
});

function normalizeStaffPhone<T extends z.infer<typeof staffBaseSchema>>(
  value: T,
  context: z.RefinementCtx,
) {
  const phone = normalizeOptionalPhoneToE164({
    value: value.phone,
    country: value.phoneCountry,
  });

  if (
    typeof value.phone === "string" &&
    value.phone.trim().length > 0 &&
    !phone
  ) {
    context.addIssue({
      code: "custom",
      message: phoneValidationMessage,
      path: ["phone"],
    });
  }

  return {
    ...value,
    name: value.name,
    title: value.title,
    phone,
    email: value.email,
  };
}

export const createStaffSchema = staffBaseSchema.transform(normalizeStaffPhone);

export const updateStaffSchema = staffBaseSchema
  .extend({
    staffId: idSchema,
    isActive: activeSchema,
  })
  .transform((value, context) => ({
    ...normalizeStaffPhone(value, context),
    staffId: value.staffId,
    isActive: value.isActive,
  }));

export const createServiceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter the service name.")
    .max(90, "Use a shorter service name."),
  description: optionalText(240, "Use a shorter description."),
  durationMinutes: z.coerce
    .number()
    .int("Duration must be a whole number of minutes.")
    .min(5, "Duration must be at least 5 minutes.")
    .max(480, "Duration must be 8 hours or less."),
  priceCents: z.preprocess(
    (value) => {
      if (value === null || value === undefined || value === "") {
        return null;
      }

      return value;
    },
    z.coerce
      .number()
      .int("Price must use whole cents.")
      .min(0, "Price cannot be negative.")
      .max(1_000_000, "Use a lower service price.")
      .nullable(),
  ),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .default("EUR")
    .refine((value) => value === "EUR", "Currency must be EUR."),
});

export const updateServiceSchema = createServiceSchema.extend({
  serviceId: idSchema,
  isActive: activeSchema,
});

export const staffServiceAssignmentSchema = z.object({
  staffId: idSchema,
  serviceId: idSchema,
});
