export const defaultBusinessTimezone = "Europe/Istanbul";

export const businessTimezones = [
  "Europe/Istanbul",
  "Europe/Warsaw",
  "Europe/London",
  "Europe/Berlin",
  "UTC",
] as const;

export type BusinessTimezone = (typeof businessTimezones)[number];

export function isSupportedBusinessTimezone(
  value: string,
): value is BusinessTimezone {
  return businessTimezones.includes(value as BusinessTimezone);
}

export function normalizeBusinessTimezone(value: unknown): BusinessTimezone {
  return typeof value === "string" && isSupportedBusinessTimezone(value)
    ? value
    : defaultBusinessTimezone;
}
