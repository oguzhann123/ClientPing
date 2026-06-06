"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireBusiness } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
import {
  updateBusinessBookingHoursSchema,
  updateStaffAvailabilitySchema,
} from "@/lib/validation/availability";
import { weekdays } from "@/lib/availability/weekdays";

type AvailabilityActionState = {
  error?: string;
};

type ParsedDay = {
  weekday: number;
  isClosed?: boolean;
  isAvailable?: boolean;
  startMinute: number;
  endMinute: number;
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

function timeToMinute(value: FormDataEntryValue | null): number {
  if (typeof value !== "string") {
    return Number.NaN;
  }

  const [hours, minutes] = value.split(":").map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 24 ||
    minutes < 0 ||
    minutes > 59 ||
    (hours === 24 && minutes !== 0)
  ) {
    return Number.NaN;
  }

  return hours * 60 + minutes;
}

function parseWeek(formData: FormData, kind: "business" | "staff"): ParsedDay[] {
  return weekdays.map(({ value }) => {
    const closedKey = kind === "business" ? `closed-${value}` : `available-${value}`;

    return {
      weekday: value,
      ...(kind === "business"
        ? { isClosed: formData.get(closedKey) === "on" }
        : { isAvailable: formData.get(closedKey) === "on" }),
      startMinute: timeToMinute(formData.get(`start-${value}`)),
      endMinute: timeToMinute(formData.get(`end-${value}`)),
    };
  });
}

export async function getBusinessBookingHours() {
  const businessId = await requireOwnedBusinessId();

  return prisma.businessBookingHour.findMany({
    where: { businessId },
    orderBy: { weekday: "asc" },
  });
}

export async function getStaffAvailability(staffId: string) {
  const businessId = await requireOwnedBusinessId();
  const staff = await prisma.staff.findFirst({
    where: { id: staffId, businessId },
    select: { id: true },
  });

  if (!staff) {
    return [];
  }

  return prisma.staffAvailability.findMany({
    where: { businessId, staffId },
    orderBy: { weekday: "asc" },
  });
}

export async function updateBusinessBookingHoursAction(
  _previousState: AvailabilityActionState,
  formData: FormData,
): Promise<AvailabilityActionState> {
  const businessId = await requireOwnedBusinessId();
  const parsed = updateBusinessBookingHoursSchema.safeParse({
    hours: parseWeek(formData, "business"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check your booking hours.",
    };
  }

  try {
    await prisma.$transaction(
      parsed.data.hours.map((hour) =>
        prisma.businessBookingHour.upsert({
          where: {
            businessId_weekday: {
              businessId,
              weekday: hour.weekday,
            },
          },
          create: {
            businessId,
            weekday: hour.weekday,
            isClosed: hour.isClosed,
            startMinute: hour.startMinute,
            endMinute: hour.endMinute,
          },
          update: {
            isClosed: hour.isClosed,
            startMinute: hour.startMinute,
            endMinute: hour.endMinute,
          },
        }),
      ),
    );
  } catch {
    return { error: "Could not save booking hours. Try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/availability");
  return {};
}

export async function updateStaffAvailabilityAction(
  _previousState: AvailabilityActionState,
  formData: FormData,
): Promise<AvailabilityActionState> {
  const businessId = await requireOwnedBusinessId();
  const staffId = formData.get("staffId");

  if (typeof staffId !== "string" || !staffId) {
    return { error: "Choose a staff member." };
  }

  const staff = await prisma.staff.findFirst({
    where: { id: staffId, businessId },
    select: { id: true },
  });

  if (!staff) {
    return { error: "Choose a staff member from your business." };
  }

  const parsed = updateStaffAvailabilitySchema.safeParse({
    staffId,
    availability: parseWeek(formData, "staff"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check staff availability.",
    };
  }

  try {
    await prisma.$transaction(
      parsed.data.availability.map((availability) =>
        prisma.staffAvailability.upsert({
          where: {
            staffId_weekday: {
              staffId,
              weekday: availability.weekday,
            },
          },
          create: {
            businessId,
            staffId,
            weekday: availability.weekday,
            isAvailable: availability.isAvailable,
            startMinute: availability.startMinute,
            endMinute: availability.endMinute,
          },
          update: {
            isAvailable: availability.isAvailable,
            startMinute: availability.startMinute,
            endMinute: availability.endMinute,
          },
        }),
      ),
    );
  } catch {
    return { error: "Could not save staff availability. Try again." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/availability");
  return {};
}
