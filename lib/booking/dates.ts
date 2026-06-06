import { weekdays } from "@/lib/availability/weekdays";

export type DateParts = {
  year: number;
  month: number;
  day: number;
};

export function parseDateValue(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

export function projectWeekdayFromDateValue(value: string): number | null {
  const parts = parseDateValue(value);

  if (!parts) {
    return null;
  }

  const jsUtcDay = new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day),
  ).getUTCDay();

  return (jsUtcDay + 6) % weekdays.length;
}

export function dateValueAndMinuteToUtcDate(
  dateValue: string,
  minute: number,
): Date | null {
  const parts = parseDateValue(dateValue);

  if (!parts || minute < 0 || minute > 1440) {
    return null;
  }

  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;

  return new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day, hours, minutes),
  );
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function todayDateValue(): string {
  return new Date().toISOString().slice(0, 10);
}

export function tomorrowDateValue(): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 1);

  return date.toISOString().slice(0, 10);
}
