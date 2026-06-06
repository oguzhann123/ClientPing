import { NextResponse } from "next/server";
import type { MessageTemplateType } from "@prisma/client";
import { isValidCronAuthorization } from "@/lib/jobs/env";
import { prisma } from "@/lib/prisma";
import { normalizePhoneToE164 } from "@/lib/phone/normalize";
import { sendWhatsAppTemplateMessage } from "@/lib/whatsapp/client";
import { buildAppointmentTemplatePayload } from "@/lib/whatsapp/messages";

export const runtime = "nodejs";

const batchSize = 10;

type ProcessResult = {
  id: string;
  status: "sent" | "failed" | "skipped" | "locked";
};

function safeErrorMessage(message: string | undefined): string {
  return message?.slice(0, 180) || "WhatsApp message could not be sent.";
}

async function skipMessage(id: string, message: string): Promise<ProcessResult> {
  await prisma.messageLog.update({
    where: { id },
    data: {
      status: "SKIPPED",
      skippedAt: new Date(),
      providerErrorMessage: safeErrorMessage(message),
    },
  });

  return { id, status: "skipped" };
}

async function processMessageLog(id: string): Promise<ProcessResult> {
  const locked = await prisma.messageLog.updateMany({
    where: { id, status: "PENDING" },
    data: { status: "SENDING" },
  });

  if (locked.count !== 1) {
    return { id, status: "locked" };
  }

  const messageLog = await prisma.messageLog.findUnique({
    where: { id },
    include: {
      appointment: {
        include: {
          business: {
            include: {
              messageTemplates: {
                where: {
                  isActive: true,
                },
              },
            },
          },
          client: { select: { name: true, phone: true } },
          service: { select: { name: true } },
          staff: { select: { name: true } },
        },
      },
    },
  });

  if (!messageLog) {
    return { id, status: "skipped" };
  }

  const appointment = messageLog.appointment;

  if (appointment.status !== "CONFIRMED") {
    return skipMessage(id, "Appointment is not confirmed.");
  }

  const phone = normalizePhoneToE164({ value: appointment.client.phone });

  if (!phone) {
    return skipMessage(id, "Client phone is not valid for WhatsApp.");
  }

  const template = appointment.business.messageTemplates.find(
    (item) =>
      item.type === (messageLog.type as MessageTemplateType) &&
      item.providerTemplateName,
  );

  if (!template?.providerTemplateName) {
    return skipMessage(id, "WhatsApp template is not configured.");
  }

  const result = await sendWhatsAppTemplateMessage({
    payload: buildAppointmentTemplatePayload({
      to: phone,
      providerTemplateName: template.providerTemplateName,
      language: template.language,
      businessName: appointment.business.name,
      customerName: appointment.client.name,
      serviceName: appointment.service.name,
      staffName: appointment.staff.name,
      startsAt: appointment.startsAt,
      timeZone: appointment.business.timezone,
    }),
  });

  if (!result.ok) {
    await prisma.messageLog.update({
      where: { id },
      data: {
        status: "FAILED",
        failedAt: new Date(),
        providerErrorCode: result.errorCode,
        providerErrorMessage: safeErrorMessage(result.error),
      },
    });

    return { id, status: "failed" };
  }

  await prisma.messageLog.update({
    where: { id },
    data: {
      status: "SENT",
      sentAt: new Date(),
      providerMessageId: result.providerMessageId,
      providerErrorCode: null,
      providerErrorMessage: null,
    },
  });

  return { id, status: "sent" };
}

export async function POST(request: Request) {
  if (!isValidCronAuthorization(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const dueMessages = await prisma.messageLog.findMany({
    where: {
      status: "PENDING",
      scheduledFor: { lte: new Date() },
    },
    orderBy: { scheduledFor: "asc" },
    take: batchSize,
    select: { id: true },
  });

  const results: ProcessResult[] = [];

  for (const message of dueMessages) {
    results.push(await processMessageLog(message.id));
  }

  return NextResponse.json({
    processed: results.length,
    sent: results.filter((result) => result.status === "sent").length,
    failed: results.filter((result) => result.status === "failed").length,
    skipped: results.filter((result) => result.status === "skipped").length,
  });
}
