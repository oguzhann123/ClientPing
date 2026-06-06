"use server";

import { revalidatePath } from "next/cache";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import {
  updateBusinessPhoneSchema,
  updateBusinessTimezoneSchema,
} from "@/lib/validation/business";

type SettingsActionState = {
  error?: string;
};

export async function updateBusinessTimezoneAction(formData: FormData): Promise<void> {
  const { user, business } = await requireBusiness();
  const parsed = updateBusinessTimezoneSchema.safeParse({
    timezone: formData.get("timezone"),
  });

  if (!parsed.success) {
    return;
  }

  await prisma.business.updateMany({
    where: { id: business.id, ownerId: user.id },
    data: { timezone: parsed.data.timezone },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard/clients");
}

export async function updateBusinessPhoneAction(
  _previousState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  const { user, business } = await requireBusiness();
  const parsed = updateBusinessPhoneSchema.safeParse({
    phoneCountry: formData.get("phoneCountry"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Enter a valid phone number for the selected country.",
    };
  }

  await prisma.business.updateMany({
    where: { id: business.id, ownerId: user.id },
    data: { phone: parsed.data.phone },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/booking-page");
  return {};
}
