"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import {
  createStaffSchema,
  updateStaffSchema,
} from "@/lib/validation/staff-services";

type StaffActionState = {
  error?: string;
};

async function requireOwnedBusinessId(): Promise<string> {
  const { user, business } = await requireBusiness();
  const ownedBusiness = await prisma.business.findFirst({
    where: { id: business.id, ownerId: user.id },
    select: { id: true },
  });

  if (!ownedBusiness) {
    redirect("/sign-in");
  }

  return ownedBusiness.id;
}

export async function createStaffAction(
  _previousState: StaffActionState,
  formData: FormData,
): Promise<StaffActionState> {
  const businessId = await requireOwnedBusinessId();
  const parsed = createStaffSchema.safeParse({
    name: formData.get("name"),
    title: formData.get("title"),
    phoneCountry: formData.get("phoneCountry"),
    phone: formData.get("phone"),
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check the staff details.",
    };
  }

  try {
    await prisma.staff.create({
      data: {
        businessId,
        name: parsed.data.name,
        title: parsed.data.title,
        phone: parsed.data.phone,
        email: parsed.data.email,
      },
    });
  } catch {
    return { error: "Could not save this staff member. Try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/staff");
  revalidatePath("/dashboard/services");
  return {};
}

export async function updateStaffAction(formData: FormData): Promise<void> {
  const businessId = await requireOwnedBusinessId();
  const parsed = updateStaffSchema.safeParse({
    staffId: formData.get("staffId"),
    name: formData.get("name"),
    title: formData.get("title"),
    phoneCountry: formData.get("phoneCountry"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    isActive: formData.get("isActive"),
  });

  if (!parsed.success) {
    return;
  }

  await prisma.staff.updateMany({
    where: { id: parsed.data.staffId, businessId },
    data: {
      name: parsed.data.name,
      title: parsed.data.title,
      phone: parsed.data.phone,
      email: parsed.data.email,
      isActive: parsed.data.isActive,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/staff");
  revalidatePath("/dashboard/services");
}

export async function deactivateStaffAction(formData: FormData): Promise<void> {
  const businessId = await requireOwnedBusinessId();
  const staffId = formData.get("staffId");

  if (typeof staffId !== "string" || !staffId) {
    return;
  }

  await prisma.staff.updateMany({
    where: { id: staffId, businessId },
    data: { isActive: false },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/staff");
  revalidatePath("/dashboard/services");
}
