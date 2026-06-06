"use client";

import { useActionState } from "react";
import { createStaffAction } from "@/app/dashboard/staff/actions";
import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/components/ui/phone-input";

const inputClass =
  "mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf";

export function StaffForm() {
  const [state, formAction, isPending] = useActionState(createStaffAction, {});

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="staff-name">
          Name
        </label>
        <input
          className={inputClass}
          id="staff-name"
          name="name"
          placeholder="Maya"
          required
          type="text"
        />
      </div>
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="staff-title">
          Role
        </label>
        <input
          className={inputClass}
          id="staff-title"
          name="title"
          placeholder="Stylist"
          type="text"
        />
      </div>
      <PhoneInput id="staff-phone" label="Phone" />
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="staff-email">
          Email
        </label>
        <input
          autoComplete="email"
          className={inputClass}
          id="staff-email"
          name="email"
          placeholder="maya@example.com"
          type="email"
        />
      </div>
      {state.error ? (
        <p className="rounded-md bg-[#fff3cd] p-3 text-sm font-medium text-[#7a5a00] md:col-span-2">
          {state.error}
        </p>
      ) : null}
      <div className="md:col-span-2">
        <Button disabled={isPending} type="submit">
          {isPending ? "Saving..." : "Add staff member"}
        </Button>
      </div>
    </form>
  );
}
