"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/components/ui/phone-input";
import { createBusinessAction } from "@/app/onboarding/business/actions";
import { businessTimezones, defaultBusinessTimezone } from "@/lib/time/timezones";

export function BusinessForm() {
  const [state, formAction, isPending] = useActionState(
    createBusinessAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="name">
          Business name
        </label>
        <input
          autoComplete="organization"
          className="mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
          id="name"
          name="name"
          placeholder="Bella Studio"
          required
          type="text"
        />
      </div>
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="bookingSlug">
          Booking link
        </label>
        <div className="mt-2 flex min-h-11 overflow-hidden rounded-md border border-line bg-white focus-within:border-leaf">
          <span className="flex items-center bg-paper px-3 text-sm text-[#68716b]">
            clientping.app/
          </span>
          <input
            autoComplete="off"
            className="min-w-0 flex-1 px-3 text-sm outline-none"
            id="bookingSlug"
            name="bookingSlug"
            placeholder="bella-studio"
            required
            type="text"
          />
        </div>
        <p className="mt-2 text-xs text-[#68716b]">
          Use letters, numbers, and dashes. We will clean it up before saving.
        </p>
      </div>
      <PhoneInput
        helpText="Used for your booking page and WhatsApp messages."
        id="phone"
        label="Business phone / WhatsApp"
        required
      />
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="timezone">
          Business timezone
        </label>
        <select
          className="mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
          defaultValue={defaultBusinessTimezone}
          id="timezone"
          name="timezone"
          required
        >
          {businessTimezones.map((timezone) => (
            <option key={timezone} value={timezone}>
              {timezone}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-[#68716b]">
          Used for appointment times, reminders, and calendar links.
        </p>
      </div>
      {state.error ? (
        <p className="rounded-md bg-[#fff3cd] p-3 text-sm font-medium text-[#7a5a00]">
          {state.error}
        </p>
      ) : null}
      <Button className="w-full" disabled={isPending} type="submit">
        {isPending ? "Saving..." : "Continue to dashboard"}
      </Button>
    </form>
  );
}
