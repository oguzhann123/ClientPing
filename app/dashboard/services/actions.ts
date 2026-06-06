"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import {
  createServiceSchema,
  staffServiceAssignmentSchema,
  updateServiceSchema,
} from "@/lib/validation/staff-services";

type ServiceActionState = {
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

function priceEurosToCents(value: FormDataEntryValue | null): number | null {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const normalized = value.trim().replace(",", ".");
  const parsed = Number(normalized);

  if (!Number.isFinite(parsed)) {
    return Number.NaN;
  }

  return Math.round(parsed * 100);
}

export async function createServiceAction(
  _previousState: ServiceActionState,
  formData: FormData,
): Promise<ServiceActionState> {
  const businessId = await requireOwnedBusinessId();
  const parsed = createServiceSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    durationMinutes: formData.get("durationMinutes"),
    priceCents: priceEurosToCents(formData.get("priceEuros")),
    currency: formData.get("currency") ?? "EUR",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check the service details.",
    };
  }

  try {
    await prisma.service.create({
      data: {
        businessId,
        name: parsed.data.name,
        description: parsed.data.description,
        durationMinutes: parsed.data.durationMinutes,
        priceCents: parsed.data.priceCents,
        currency: parsed.data.currency,
      },
    });
  } catch {
    return { error: "Could not save this service. Try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/services");
  return {};
}

export async function updateServiceAction(formData: FormData): Promise<void> {
  const businessId = await requireOwnedBusinessId();
  const parsed = updateServiceSchema.safeParse({
    serviceId: formData.get("serviceId"),
    name: formData.get("name"),
    description: formData.get("description"),
    durationMinutes: formData.get("durationMinutes"),
    priceCents: priceEurosToCents(formData.get("priceEuros")),
    currency: formData.get("currency") ?? "EUR",
    isActive: formData.get("isActive"),
  });

  if (!parsed.success) {
    return;
  }

  await prisma.service.updateMany({
    where: { id: parsed.data.serviceId, businessId },
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      durationMinutes: parsed.data.durationMinutes,
      priceCents: parsed.data.priceCents,
      currency: parsed.data.currency,
      isActive: parsed.data.isActive,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/services");
}

export async function deactivateServiceAction(
  formData: FormData,
): Promise<void> {
  const businessId = await requireOwnedBusinessId();
  const serviceId = formData.get("serviceId");

  if (typeof serviceId !== "string" || !serviceId) {
    return;
  }

  await prisma.service.updateMany({
    where: { id: serviceId, businessId },
    data: { isActive: false },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/services");
}

export async function assignStaffToServiceAction(
  formData: FormData,
): Promise<void> {
  const businessId = await requireOwnedBusinessId();
  const parsed = staffServiceAssignmentSchema.safeParse({
    staffId: formData.get("staffId"),
    serviceId: formData.get("serviceId"),
  });

  if (!parsed.success) {
    return;
  }

  const [staff, service] = await Promise.all([
    prisma.staff.findFirst({
      where: { id: parsed.data.staffId, businessId, isActive: true },
      select: { id: true },
    }),
    prisma.service.findFirst({
      where: { id: parsed.data.serviceId, businessId, isActive: true },
      select: { id: true },
    }),
  ]);

  if (!staff || !service) {
    return;
  }

  await prisma.staffService.upsert({
    where: {
      staffId_serviceId: {
        staffId: parsed.data.staffId,
        serviceId: parsed.data.serviceId,
      },
    },
    create: {
      businessId,
      staffId: parsed.data.staffId,
      serviceId: parsed.data.serviceId,
    },
    update: {},
  });

  revalidatePath("/dashboard/services");
  revalidatePath("/dashboard/staff");
}

export async function removeStaffFromServiceAction(
  formData: FormData,
): Promise<void> {
  const businessId = await requireOwnedBusinessId();
  const parsed = staffServiceAssignmentSchema.safeParse({
    staffId: formData.get("staffId"),
    serviceId: formData.get("serviceId"),
  });

  if (!parsed.success) {
    return;
  }

  await prisma.staffService.deleteMany({
    where: {
      businessId,
      staffId: parsed.data.staffId,
      serviceId: parsed.data.serviceId,
    },
  });

  revalidatePath("/dashboard/services");
  revalidatePath("/dashboard/staff");
}
