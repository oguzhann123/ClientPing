export type AvailabilityWindow = {
  weekday: number;
  startMinute: number;
  endMinute: number;
};

export type BusinessHourWindow = AvailabilityWindow & {
  isClosed: boolean;
};

export type StaffAvailabilityWindow = AvailabilityWindow & {
  isAvailable: boolean;
};

export type SlotGenerationInput = {
  businessHour: BusinessHourWindow | null;
  staffAvailability: StaffAvailabilityWindow | null;
  serviceDurationMinutes: number;
  slotIntervalMinutes?: number;
};

export type BookedInterval = {
  startsAtMinute: number;
  endsAtMinute: number;
};

function roundUpToInterval(value: number, interval: number): number {
  return Math.ceil(value / interval) * interval;
}

export function formatMinuteOfDay(minute: number): string {
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function generateAvailableSlotMinutes({
  businessHour,
  staffAvailability,
  serviceDurationMinutes,
  slotIntervalMinutes = 30,
}: SlotGenerationInput): number[] {
  if (
    !businessHour ||
    !staffAvailability ||
    businessHour.isClosed ||
    !staffAvailability.isAvailable ||
    serviceDurationMinutes <= 0 ||
    slotIntervalMinutes <= 0
  ) {
    return [];
  }

  const startMinute = Math.max(
    businessHour.startMinute,
    staffAvailability.startMinute,
  );
  const endMinute = Math.min(businessHour.endMinute, staffAvailability.endMinute);
  const firstSlot = roundUpToInterval(startMinute, slotIntervalMinutes);
  const slots: number[] = [];

  for (
    let slotMinute = firstSlot;
    slotMinute + serviceDurationMinutes <= endMinute;
    slotMinute += slotIntervalMinutes
  ) {
    slots.push(slotMinute);
  }

  return slots;
}

export function filterBookedSlotMinutes(
  slots: number[],
  serviceDurationMinutes: number,
  bookedIntervals: BookedInterval[],
): number[] {
  return slots.filter((slotMinute) => {
    const slotEndMinute = slotMinute + serviceDurationMinutes;

    return !bookedIntervals.some(
      (interval) =>
        interval.startsAtMinute < slotEndMinute &&
        interval.endsAtMinute > slotMinute,
    );
  });
}

export function minuteOfDayFromDate(date: Date): number {
  return date.getUTCHours() * 60 + date.getUTCMinutes();
}
