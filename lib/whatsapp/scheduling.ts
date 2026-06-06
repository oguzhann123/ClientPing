import type { MessageTemplateType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

type ScheduleAppointmentMessagesInput = {
  appointmentId: string;
  now?: Date;
};

type ScheduleCandidate = {
  type: MessageTemplateType;
  scheduledFor: Date;
};

function subtractHours(date: Date, hours: number): Date {
  return new Date(date.getTime() - hours * 60 * 60 * 1000);
}

function scheduleCandidates(startsAt: Date, now: Date): ScheduleCandidate[] {
  const candidates: ScheduleCandidate[] = [
    { type: "BOOKING_CONFIRMATION", scheduledFor: now },
    {
      type: "APPOINTMENT_REMINDER_24H",
      scheduledFor: subtractHours(startsAt, 24),
    },
    {
      type: "APPOINTMENT_REMINDER_2H",
      scheduledFor: subtractHours(startsAt, 2),
    },
  ];

  return candidates.filter(
    (candidate) =>
      candidate.type === "BOOKING_CONFIRMATION" ||
      candidate.scheduledFor > now,
  );
}

export async function scheduleAppointmentMessages({
  appointmentId,
  now = new Date(),
}: ScheduleAppointmentMessagesInput): Promise<void> {
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    select: {
      id: true,
      businessId: true,
      clientId: true,
      startsAt: true,
      status: true,
    },
  });

  if (!appointment || appointment.status === "CANCELED") {
    return;
  }

  await prisma.messageLog.createMany({
    data: scheduleCandidates(appointment.startsAt, now).map((candidate) => ({
      businessId: appointment.businessId,
      appointmentId: appointment.id,
      clientId: appointment.clientId,
      type: candidate.type,
      status: "PENDING",
      scheduledFor: candidate.scheduledFor,
    })),
    skipDuplicates: true,
  });
}

export async function scheduleAppointmentMessagesWithClient({
  tx,
  appointmentId,
  now = new Date(),
}: ScheduleAppointmentMessagesInput & {
  tx: Prisma.TransactionClient;
}): Promise<void> {
  const appointment = await tx.appointment.findUnique({
    where: { id: appointmentId },
    select: {
      id: true,
      businessId: true,
      clientId: true,
      startsAt: true,
      status: true,
    },
  });

  if (!appointment || appointment.status === "CANCELED") {
    return;
  }

  await tx.messageLog.createMany({
    data: scheduleCandidates(appointment.startsAt, now).map((candidate) => ({
      businessId: appointment.businessId,
      appointmentId: appointment.id,
      clientId: appointment.clientId,
      type: candidate.type,
      status: "PENDING",
      scheduledFor: candidate.scheduledFor,
    })),
    skipDuplicates: true,
  });
}
