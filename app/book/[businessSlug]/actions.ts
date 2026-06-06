"use server";

import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import {
  addMinutes,
  projectWeekdayFromDateValue,
} from "@/lib/booking/dates";
import {
  filterBookedSlotMinutes,
  generateAvailableSlotMinutes,
} from "@/lib/availability/slots";
import { prisma } from "@/lib/prisma";
import {
  dateValueAndMinuteToUtcDateInTimeZone,
  minuteOfDayInTimeZone,
} from "@/lib/time/datetime";
import { createPublicBookingSchema } from "@/lib/validation/booking";
import { scheduleAppointmentMessages } from "@/lib/whatsapp/scheduling";

type PublicBookingState = {
  error?: string;
};

function createPublicAppointmentToken(): string {
  return randomBytes(24).toString("hex");
}

function parseStaffSlot(value: string): { staffId: string; minute: number } | null {
  const [staffId, minuteValue] = value.split(":");
  const minute = Number(minuteValue);

  if (!staffId || !Number.isInteger(minute) || minute < 0 || minute > 1440) {
    return null;
  }

  return { staffId, minute };
}

async function isSlotStillAvailable({
  businessId,
  serviceId,
  staffId,
  dateValue,
  startMinute,
  durationMinutes,
  timeZone,
}: {
  businessId: string;
  serviceId: string;
  staffId: string;
  dateValue: string;
  startMinute: number;
  durationMinutes: number;
  timeZone: string;
}): Promise<boolean> {
  const weekday = projectWeekdayFromDateValue(dateValue);
  const startsAt = dateValueAndMinuteToUtcDateInTimeZone({
    dateValue,
    minute: startMinute,
    timeZone,
  });

  if (weekday === null || !startsAt) {
    return false;
  }

  const endsAt = addMinutes(startsAt, durationMinutes);
  const [businessHour, staffAvailability, assignment, appointments] =
    await Promise.all([
      prisma.businessBookingHour.findUnique({
        where: { businessId_weekday: { businessId, weekday } },
      }),
      prisma.staffAvailability.findUnique({
        where: { staffId_weekday: { staffId, weekday } },
      }),
      prisma.staffService.findUnique({
        where: { staffId_serviceId: { staffId, serviceId } },
        select: { businessId: true },
      }),
      prisma.appointment.findMany({
        where: {
          businessId,
          staffId,
          status: { not: "CANCELED" },
          startsAt: { lt: endsAt },
          endsAt: { gt: startsAt },
        },
        select: { startsAt: true, endsAt: true },
      }),
    ]);

  if (!assignment || assignment.businessId !== businessId) {
    return false;
  }

  const slots = generateAvailableSlotMinutes({
    businessHour,
    staffAvailability,
    serviceDurationMinutes: durationMinutes,
  });
  const filteredSlots = filterBookedSlotMinutes(
    slots,
    durationMinutes,
    appointments.map((appointment) => ({
      startsAtMinute: minuteOfDayInTimeZone(appointment.startsAt, timeZone),
      endsAtMinute: minuteOfDayInTimeZone(appointment.endsAt, timeZone),
    })),
  );

  return filteredSlots.includes(startMinute);
}

export async function createPublicBookingAction(
  _previousState: PublicBookingState,
  formData: FormData,
): Promise<PublicBookingState> {
  const parsed = createPublicBookingSchema.safeParse({
    businessSlug: formData.get("businessSlug"),
    serviceId: formData.get("serviceId"),
    staffSlot: formData.get("staffSlot"),
    date: formData.get("date"),
    customerPhoneCountry: formData.get("customerPhoneCountry"),
    customerName: formData.get("customerName"),
    customerPhone: formData.get("customerPhone"),
    customerNote: formData.get("customerNote"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check your booking details.",
    };
  }

  const staffSlot = parseStaffSlot(parsed.data.staffSlot);

  if (!staffSlot) {
    return { error: "Choose a valid time." };
  }

  const business = await prisma.business.findUnique({
    where: { bookingSlug: parsed.data.businessSlug },
    select: {
      id: true,
      name: true,
      timezone: true,
      services: {
        where: { id: parsed.data.serviceId, isActive: true },
        select: { id: true, durationMinutes: true },
      },
      staff: {
        where: { id: staffSlot.staffId, isActive: true },
        select: { id: true },
      },
    },
  });

  const service = business?.services[0];
  const staff = business?.staff[0];

  if (!business || !service || !staff || service.durationMinutes <= 0) {
    return { error: "This booking option is no longer available." };
  }

  const startsAt = dateValueAndMinuteToUtcDateInTimeZone({
    dateValue: parsed.data.date,
    minute: staffSlot.minute,
    timeZone: business.timezone,
  });

  if (!startsAt) {
    return { error: "Choose a valid date and time." };
  }

  if (startsAt <= new Date()) {
    return { error: "Choose a future time." };
  }

  const endsAt = addMinutes(startsAt, service.durationMinutes);

  let appointmentId: string | null = null;
  let publicToken: string | null = null;

  try {
    const appointment = await prisma.$transaction(async (tx) => {
      const stillAvailable = await isSlotStillAvailable({
        businessId: business.id,
        serviceId: service.id,
        staffId: staff.id,
        dateValue: parsed.data.date,
        startMinute: staffSlot.minute,
        durationMinutes: service.durationMinutes,
        timeZone: business.timezone,
      });

      if (!stillAvailable) {
        return null;
      }

      const client = await tx.client.create({
        data: {
          businessId: business.id,
          name: parsed.data.customerName,
          phone: parsed.data.customerPhone,
        },
      });

      return tx.appointment.create({
        data: {
          businessId: business.id,
          clientId: client.id,
          staffId: staff.id,
          serviceId: service.id,
          startsAt,
          endsAt,
          status: "CONFIRMED",
          customerNote: parsed.data.customerNote,
          publicToken: createPublicAppointmentToken(),
        },
        select: { id: true, publicToken: true },
      });
    });

    if (!appointment) {
      return { error: "That time was just taken. Choose another time." };
    }

    appointmentId = appointment.id;
    publicToken = appointment.publicToken;
  } catch {
    return { error: "Could not create your booking. Try again." };
  }

  if (appointmentId) {
    try {
      await scheduleAppointmentMessages({ appointmentId });
    } catch {
      // Booking must remain reliable even if reminder scheduling fails.
    }
  }

  redirect(`/book/${parsed.data.businessSlug}/confirmed?token=${publicToken}`);
}
