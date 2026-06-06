"use client";

import { useActionState } from "react";
import {
  updateBusinessBookingHoursAction,
  updateStaffAvailabilityAction,
} from "@/app/dashboard/availability/actions";
import { Button } from "@/components/ui/button";
import { weekdays } from "@/lib/availability/weekdays";

type DayFormValue = {
  weekday: number;
  isClosed?: boolean;
  isAvailable?: boolean;
  startMinute: number;
  endMinute: number;
};

type BusinessHoursFormProps = {
  hours: DayFormValue[];
};

type StaffAvailabilityFormProps = {
  staffId: string;
  staffName: string;
  availability: DayFormValue[];
};

function minuteToInputValue(minute: number): string {
  const hours = Math.floor(minute / 60);
  const minutes = minute % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

const timeInputClass =
  "min-h-11 rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf";

export function BusinessHoursForm({ hours }: BusinessHoursFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateBusinessBookingHoursAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      {weekdays.map((day) => {
        const value = hours.find((hour) => hour.weekday === day.value);

        return (
          <div
            className="grid gap-3 rounded-md border border-line p-3 md:grid-cols-[1fr_auto_auto_auto]"
            key={day.value}
          >
            <p className="font-semibold text-ink">{day.label}</p>
            <label className="flex items-center gap-2 text-sm text-[#5d665f]">
              <input
                defaultChecked={value?.isClosed ?? false}
                name={`closed-${day.value}`}
                type="checkbox"
              />
              Closed
            </label>
            <input
              aria-label={`${day.label} opening time`}
              className={timeInputClass}
              defaultValue={minuteToInputValue(value?.startMinute ?? 540)}
              name={`start-${day.value}`}
              type="time"
            />
            <input
              aria-label={`${day.label} closing time`}
              className={timeInputClass}
              defaultValue={minuteToInputValue(value?.endMinute ?? 1020)}
              name={`end-${day.value}`}
              type="time"
            />
          </div>
        );
      })}
      {state.error ? (
        <p className="rounded-md bg-[#fff3cd] p-3 text-sm font-medium text-[#7a5a00]">
          {state.error}
        </p>
      ) : null}
      <Button disabled={isPending} type="submit">
        {isPending ? "Saving..." : "Save booking hours"}
      </Button>
    </form>
  );
}

export function StaffAvailabilityForm({
  staffId,
  staffName,
  availability,
}: StaffAvailabilityFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateStaffAvailabilityAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <input name="staffId" type="hidden" value={staffId} />
      <p className="text-sm text-[#5d665f]">
        Weekly working times for {staffName}.
      </p>
      {weekdays.map((day) => {
        const value = availability.find((item) => item.weekday === day.value);

        return (
          <div
            className="grid gap-3 rounded-md border border-line p-3 md:grid-cols-[1fr_auto_auto_auto]"
            key={day.value}
          >
            <p className="font-semibold text-ink">{day.label}</p>
            <label className="flex items-center gap-2 text-sm text-[#5d665f]">
              <input
                defaultChecked={value?.isAvailable ?? true}
                name={`available-${day.value}`}
                type="checkbox"
              />
              Available
            </label>
            <input
              aria-label={`${day.label} staff start time`}
              className={timeInputClass}
              defaultValue={minuteToInputValue(value?.startMinute ?? 540)}
              name={`start-${day.value}`}
              type="time"
            />
            <input
              aria-label={`${day.label} staff end time`}
              className={timeInputClass}
              defaultValue={minuteToInputValue(value?.endMinute ?? 1020)}
              name={`end-${day.value}`}
              type="time"
            />
          </div>
        );
      })}
      {state.error ? (
        <p className="rounded-md bg-[#fff3cd] p-3 text-sm font-medium text-[#7a5a00]">
          {state.error}
        </p>
      ) : null}
      <Button disabled={isPending} type="submit">
        {isPending ? "Saving..." : "Save staff availability"}
      </Button>
    </form>
  );
}
