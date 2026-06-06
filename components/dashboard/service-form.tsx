"use client";

import { useActionState } from "react";
import { createServiceAction } from "@/app/dashboard/services/actions";
import { Button } from "@/components/ui/button";

const inputClass =
  "mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf";

export function ServiceForm() {
  const [state, formAction, isPending] = useActionState(
    createServiceAction,
    {},
  );

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
      <div>
        <label
          className="text-sm font-semibold text-ink"
          htmlFor="service-name"
        >
          Service name
        </label>
        <input
          className={inputClass}
          id="service-name"
          name="name"
          placeholder="Haircut"
          required
          type="text"
        />
      </div>
      <div>
        <label
          className="text-sm font-semibold text-ink"
          htmlFor="service-duration"
        >
          Duration
        </label>
        <input
          className={inputClass}
          id="service-duration"
          min={5}
          name="durationMinutes"
          placeholder="45"
          required
          step={5}
          type="number"
        />
      </div>
      <div>
        <label
          className="text-sm font-semibold text-ink"
          htmlFor="service-price"
        >
          Price
        </label>
        <input
          className={inputClass}
          id="service-price"
          min={0}
          name="priceEuros"
          placeholder="29"
          step="0.01"
          type="number"
        />
        <input name="currency" type="hidden" value="EUR" />
      </div>
      <div>
        <label
          className="text-sm font-semibold text-ink"
          htmlFor="service-description"
        >
          Description
        </label>
        <input
          className={inputClass}
          id="service-description"
          name="description"
          placeholder="Simple cut and styling"
          type="text"
        />
      </div>
      {state.error ? (
        <p className="rounded-md bg-[#fff3cd] p-3 text-sm font-medium text-[#7a5a00] md:col-span-2">
          {state.error}
        </p>
      ) : null}
      <div className="md:col-span-2">
        <Button disabled={isPending} type="submit">
          {isPending ? "Saving..." : "Add service"}
        </Button>
      </div>
    </form>
  );
}
