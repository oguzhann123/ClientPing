"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";

type AuthFormProps = {
  action: (
    previousState: { error?: string },
    formData: FormData,
  ) => Promise<{ error?: string }>;
  buttonLabel: string;
  footerHref: string;
  footerLabel: string;
  footerText: string;
};

export function AuthForm({
  action,
  buttonLabel,
  footerHref,
  footerLabel,
  footerText,
}: AuthFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="email">
          Email
        </label>
        <input
          autoComplete="email"
          className="mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
          id="email"
          name="email"
          required
          type="email"
        />
      </div>
      <div>
        <label className="text-sm font-semibold text-ink" htmlFor="password">
          Password
        </label>
        <input
          autoComplete="current-password"
          className="mt-2 min-h-11 w-full rounded-md border border-line bg-white px-3 text-sm outline-none focus:border-leaf"
          id="password"
          minLength={8}
          name="password"
          required
          type="password"
        />
      </div>
      {state.error ? (
        <p className="rounded-md bg-[#fff3cd] p-3 text-sm font-medium text-[#7a5a00]">
          {state.error}
        </p>
      ) : null}
      <Button className="w-full" disabled={isPending} type="submit">
        {isPending ? "Please wait..." : buttonLabel}
      </Button>
      <p className="text-center text-sm text-[#5d665f]">
        {footerText}{" "}
        <Link className="font-semibold text-leaf" href={footerHref}>
          {footerLabel}
        </Link>
      </p>
    </form>
  );
}
