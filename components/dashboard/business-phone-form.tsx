"use client";

import { useActionState } from "react";
import { updateBusinessPhoneAction } from "@/app/dashboard/settings/actions";
import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/components/ui/phone-input";

type BusinessPhoneFormProps = {
  phone: string;
};

export function BusinessPhoneForm({ phone }: BusinessPhoneFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateBusinessPhoneAction,
    {},
  );

  return (
    <form
      action={formAction}
      className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <div className="flex-1">
        <PhoneInput
          defaultValue={phone}
          id="business-phone"
          label="Business phone / WhatsApp"
          required
        />
      </div>
      <Button disabled={isPending} type="submit" variant="secondary">
        {isPending ? "Saving..." : "Save phone"}
      </Button>
      {state.error ? (
        <p className="rounded-md bg-[#fff3cd] p-3 text-sm font-medium text-[#7a5a00] sm:basis-full">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
