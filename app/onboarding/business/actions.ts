"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import { businessOnboardingSchema } from "@/lib/validation/business";

type BusinessOnboardingState = {
  error?: string;
};

export async function createBusinessAction(
  _previousState: BusinessOnboardingState,
  formData: FormData,
): Promise<BusinessOnboardingState> {
  const user = await requireUser();

  if (user.business) {
    redirect("/dashboard");
  }

  const parsed = businessOnboardingSchema.safeParse({
    name: formData.get("name"),
    bookingSlug: formData.get("bookingSlug"),
    phoneCountry: formData.get("phoneCountry"),
    phone: formData.get("phone"),
    timezone: formData.get("timezone"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check your business details.",
    };
  }

  const trialStartedAt = new Date();
  const trialEndsAt = new Date(trialStartedAt);
  trialEndsAt.setDate(trialEndsAt.getDate() + 14);

  try {
    await prisma.business.create({
      data: {
        name: parsed.data.name,
        bookingSlug: parsed.data.bookingSlug,
        phone: parsed.data.phone,
        timezone: parsed.data.timezone,
        trialStartedAt,
        trialEndsAt,
        ownerId: user.id,
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return { error: "That booking link is already taken." };
    }

    return { error: "Could not save your business. Try again." };
  }

  redirect("/dashboard");
}
