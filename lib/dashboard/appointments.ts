import type { AppointmentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type AppointmentFilter = "upcoming" | "past" | "canceled" | "all";

export const appointmentInclude = {
  client: { select: { name: true, phone: true } },
  service: { select: { name: true } },
  staff: { select: { name: true } },
  messageLogs: {
    orderBy: { scheduledFor: "asc" },
    select: {
      type: true,
      status: true,
      scheduledFor: true,
    },
  },
  business: {
    select: {
      name: true,
      timezone: true,
      messageTemplates: {
        where: {
          type: "BOOKING_CONFIRMATION",
          isActive: true,
          providerTemplateName: { not: null },
        },
        select: {
          language: true,
          providerTemplateName: true,
        },
        take: 1,
      },
    },
  },
} satisfies Prisma.AppointmentInclude;

export type BusinessAppointment = Prisma.AppointmentGetPayload<{
  include: typeof appointmentInclude;
}>;

function appointmentWhere(
  businessId: string,
  filter: AppointmentFilter,
  now = new Date(),
): Prisma.AppointmentWhereInput {
  const base: Prisma.AppointmentWhereInput = { businessId };

  if (filter === "upcoming") {
    return {
      ...base,
      status: "CONFIRMED",
      startsAt: { gte: now },
    };
  }

  if (filter === "past") {
    return {
      ...base,
      status: { not: "CANCELED" },
      startsAt: { lt: now },
    };
  }

  if (filter === "canceled") {
    return { ...base, status: "CANCELED" };
  }

  return base;
}

export function normalizeAppointmentFilter(
  value: string | undefined,
): AppointmentFilter {
  if (
    value === "upcoming" ||
    value === "past" ||
    value === "canceled" ||
    value === "all"
  ) {
    return value;
  }

  return "upcoming";
}

export async function getBusinessAppointments({
  businessId,
  filter,
}: {
  businessId: string;
  filter: AppointmentFilter;
}): Promise<BusinessAppointment[]> {
  return prisma.appointment.findMany({
    where: appointmentWhere(businessId, filter),
    include: appointmentInclude,
    orderBy:
      filter === "past" || filter === "canceled"
        ? { startsAt: "desc" }
        : { startsAt: "asc" },
  });
}

export async function getAppointmentForBusiness({
  appointmentId,
  businessId,
}: {
  appointmentId: string;
  businessId: string;
}) {
  return prisma.appointment.findFirst({
    where: { id: appointmentId, businessId },
    select: { id: true, status: true },
  });
}

export async function getAppointmentMessagingForBusiness({
  appointmentId,
  businessId,
}: {
  appointmentId: string;
  businessId: string;
}) {
  return prisma.appointment.findFirst({
    where: { id: appointmentId, businessId },
    select: {
      id: true,
      startsAt: true,
      business: {
        select: {
          name: true,
          timezone: true,
          messageTemplates: {
            where: {
              type: "BOOKING_CONFIRMATION",
              isActive: true,
              providerTemplateName: { not: null },
            },
            select: {
              language: true,
              providerTemplateName: true,
            },
            take: 1,
          },
        },
      },
      client: { select: { name: true, phone: true } },
      service: { select: { name: true } },
      staff: { select: { name: true } },
    },
  });
}

export async function updateAppointmentStatus({
  appointmentId,
  businessId,
  status,
}: {
  appointmentId: string;
  businessId: string;
  status: AppointmentStatus;
}) {
  return prisma.appointment.updateMany({
    where: { id: appointmentId, businessId },
    data: { status },
  });
}
