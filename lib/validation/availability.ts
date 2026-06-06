import { z } from "zod";

export const weekdaySchema = z.coerce
  .number()
  .int("Choose a valid weekday.")
  .min(0, "Choose a valid weekday.")
  .max(6, "Choose a valid weekday.");

const minuteSchema = z.coerce
  .number()
  .int("Use whole minutes.")
  .min(0, "Time must be after midnight.")
  .max(1440, "Time must be before the end of the day.");

const checkboxSchema = z.preprocess(
  (value) => value === "true" || value === "on" || value === true,
  z.boolean(),
);

const idSchema = z.string().trim().min(1, "Missing record.");

function validateWindow<T extends {
  startMinute: number;
  endMinute: number;
  isClosed?: boolean;
  isAvailable?: boolean;
}>(value: T, context: z.RefinementCtx) {
  const isEnabled =
    value.isClosed === undefined ? value.isAvailable === true : !value.isClosed;

  if (isEnabled && value.startMinute >= value.endMinute) {
    context.addIssue({
      code: "custom",
      message: "Start time must be before end time.",
      path: ["endMinute"],
    });
  }
}

const businessBookingHourBaseSchema = z.object({
  weekday: weekdaySchema,
  isClosed: checkboxSchema,
  startMinute: minuteSchema,
  endMinute: minuteSchema,
});

export const businessBookingHourSchema =
  businessBookingHourBaseSchema.superRefine(validateWindow);

export const updateBusinessBookingHoursSchema = z.object({
  hours: z
    .array(businessBookingHourSchema)
    .length(7, "Save all seven weekdays."),
});

const staffAvailabilityDaySchema = z
  .object({
    weekday: weekdaySchema,
    isAvailable: checkboxSchema,
    startMinute: minuteSchema,
    endMinute: minuteSchema,
  })
  .superRefine(validateWindow);

export const staffAvailabilitySchema = z
  .object({
    staffId: idSchema,
    weekday: weekdaySchema,
    isAvailable: checkboxSchema,
    startMinute: minuteSchema,
    endMinute: minuteSchema,
  })
  .superRefine(validateWindow);

export const updateStaffAvailabilitySchema = z.object({
  staffId: idSchema,
  availability: z.array(staffAvailabilityDaySchema).length(7, "Save all seven weekdays."),
});

export const slotPreviewSchema = z.object({
  serviceId: idSchema,
  staffId: idSchema,
  weekday: weekdaySchema,
  slotIntervalMinutes: z.coerce
    .number()
    .int("Use a whole interval.")
    .min(5, "Slot interval must be at least 5 minutes.")
    .max(120, "Slot interval must be 2 hours or less.")
    .default(30),
});
