import { weekdays } from "@/lib/availability/weekdays";
import { parseDateValue, type DateParts } from "@/lib/booking/dates";
import { defaultBusinessTimezone } from "@/lib/time/timezones";

type DateTimeParts = DateParts & {
  hour: number;
  minute: number;
  second: number;
};

function localPartsForUtcDate(date: Date, timeZone: string): DateTimeParts {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    calendar: "iso8601",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
    minute: "2-digit",
    month: "2-digit",
    second: "2-digit",
    timeZone,
    year: "numeric",
  });
  const values = Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
    second: Number(values.second),
  };
}

function timeZoneOffsetMs(date: Date, timeZone: string): number {
  const parts = localPartsForUtcDate(date, timeZone);
  const localAsUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );

  return localAsUtc - date.getTime();
}

export function dateValueAndMinuteToUtcDateInTimeZone({
  dateValue,
  minute,
  timeZone = defaultBusinessTimezone,
}: {
  dateValue: string;
  minute: number;
  timeZone?: string;
}): Date | null {
  const parts = parseDateValue(dateValue);

  if (!parts || minute < 0 || minute > 1440) {
    return null;
  }

  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;
  const localAsUtc = new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day, hours, minutes),
  );
  const firstGuess = new Date(
    localAsUtc.getTime() - timeZoneOffsetMs(localAsUtc, timeZone),
  );
  const secondGuess = new Date(
    localAsUtc.getTime() - timeZoneOffsetMs(firstGuess, timeZone),
  );

  return secondGuess;
}

export function minuteOfDayInTimeZone(date: Date, timeZone: string): number {
  const parts = localPartsForUtcDate(date, timeZone);

  return parts.hour * 60 + parts.minute;
}

export function dateValueInTimeZone(date: Date, timeZone: string): string {
  const parts = localPartsForUtcDate(date, timeZone);

  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(
    parts.day,
  ).padStart(2, "0")}`;
}

export function todayDateValueInTimeZone(timeZone: string): string {
  return dateValueInTimeZone(new Date(), timeZone);
}

export function tomorrowDateValueInTimeZone(timeZone: string): string {
  const todayStart = dateValueAndMinuteToUtcDateInTimeZone({
    dateValue: todayDateValueInTimeZone(timeZone),
    minute: 0,
    timeZone,
  });
  const tomorrow = new Date(
    (todayStart ?? new Date()).getTime() + 24 * 60 * 60 * 1000,
  );

  return dateValueInTimeZone(tomorrow, timeZone);
}

export function dayBoundsInTimeZone(
  dateValue: string,
  timeZone: string,
): { start: Date; end: Date } | null {
  const start = dateValueAndMinuteToUtcDateInTimeZone({
    dateValue,
    minute: 0,
    timeZone,
  });
  const end = dateValueAndMinuteToUtcDateInTimeZone({
    dateValue,
    minute: 1440,
    timeZone,
  });

  return start && end ? { start, end } : null;
}

export function projectWeekdayFromDateInTimeZone(
  date: Date,
  timeZone: string,
): number {
  const parts = localPartsForUtcDate(date, timeZone);
  const jsUtcDay = new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day),
  ).getUTCDay();

  return (jsUtcDay + 6) % weekdays.length;
}

export function formatDateTimeInTimeZone(
  date: Date,
  timeZone: string,
): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(date);
}

export function formatDateInTimeZone(date: Date | null, timeZone: string): string {
  if (!date) {
    return "None";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone,
  }).format(date);
}
