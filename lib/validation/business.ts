import { z } from "zod";
import { normalizePhoneToE164, phoneValidationMessage } from "@/lib/phone/normalize";
import { businessTimezones } from "@/lib/time/timezones";

export function normalizeBookingSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export const businessOnboardingSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your business name.")
    .max(80, "Use a shorter business name."),
  bookingSlug: z
    .string()
    .trim()
    .transform(normalizeBookingSlug)
    .pipe(
      z
        .string()
        .min(3, "Use at least 3 letters or numbers.")
        .max(48, "Use a shorter booking link.")
        .regex(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
          "Use letters, numbers, and single dashes only.",
        ),
    ),
  phoneCountry: z.unknown(),
  phone: z.unknown(),
  timezone: z.enum(businessTimezones, {
    error: "Choose a supported business timezone.",
  }),
}).transform((value, context) => {
  const phone = normalizePhoneToE164({
    value: value.phone,
    country: value.phoneCountry,
  });

  if (!phone) {
    context.addIssue({
      code: "custom",
      message: phoneValidationMessage,
      path: ["phone"],
    });
  }

  return {
    name: value.name,
    bookingSlug: value.bookingSlug,
    phone: phone ?? "",
    timezone: value.timezone,
  };
});

export const updateBusinessTimezoneSchema = z.object({
  timezone: z.enum(businessTimezones, {
    error: "Choose a supported business timezone.",
  }),
});

export const updateBusinessPhoneSchema = z
  .object({
    phoneCountry: z.unknown(),
    phone: z.unknown(),
  })
  .transform((value, context) => {
    const phone = normalizePhoneToE164({
      value: value.phone,
      country: value.phoneCountry,
    });

    if (!phone) {
      context.addIssue({
        code: "custom",
        message: phoneValidationMessage,
        path: ["phone"],
      });
    }

    return { phone: phone ?? "" };
  });
