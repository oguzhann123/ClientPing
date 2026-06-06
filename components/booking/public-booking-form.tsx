"use client";

import { useActionState } from "react";
import { createPublicBookingAction } from "@/app/book/[businessSlug]/actions";
import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/components/ui/phone-input";

type SlotOption = {
  value: string;
  label: string;
};

type PublicBookingFormProps = {
  businessSlug: string;
  serviceId: string;
  date: string;
  slots: SlotOption[];
};

const inputClass =
  "mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf";

export function PublicBookingForm({
  businessSlug,
  serviceId,
  date,
  slots,
}: PublicBookingFormProps) {
  const [state, formAction, isPending] = useActionState(
    createPublicBookingAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <input name="businessSlug" type="hidden" value={businessSlug} />
      <input name="serviceId" type="hidden" value={serviceId} />
      <input name="date" type="hidden" value={date} />
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="staffSlot">
          Time
        </label>
        <select
          className={inputClass}
          disabled={slots.length === 0}
          id="staffSlot"
          name="staffSlot"
          required
        >
          {slots.map((slot) => (
            <option key={slot.value} value={slot.value}>
              {slot.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="customerName">
          Your name
        </label>
        <input
          autoComplete="name"
          className={inputClass}
          id="customerName"
          name="customerName"
          required
          type="text"
        />
      </div>
      <PhoneInput
        countryName="customerPhoneCountry"
        id="customerPhone"
        label="Phone"
        name="customerPhone"
        required
      />
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="customerNote">
          Note
        </label>
        <textarea
          className="mt-2 min-h-24 w-full rounded-md border border-line bg-white px-3 py-3 text-sm outline-none focus:border-leaf"
          id="customerNote"
          name="customerNote"
          placeholder="Optional"
        />
      </div>
      {state.error ? (
        <p className="rounded-md bg-[#fff3cd] p-3 text-sm font-medium text-[#7a5a00]">
          {state.error}
        </p>
      ) : null}
      <Button className="w-full" disabled={isPending || slots.length === 0} type="submit">
        {isPending ? "Booking..." : "Confirm booking"}
      </Button>
    </form>
  );
}
