"use server";

import type { AppointmentStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireBusiness } from "@/lib/auth/guards";
import {
  getAppointmentForBusiness,
  getAppointmentMessagingForBusiness,
  updateAppointmentStatus,
} from "@/lib/dashboard/appointments";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppTemplateMessage } from "@/lib/whatsapp/client";
import { isWhatsAppCloudApiConfigured } from "@/lib/whatsapp/env";
import { normalizePhoneToE164 } from "@/lib/phone/normalize";
import { buildBookingConfirmationTemplatePayload } from "@/lib/whatsapp/messages";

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

function canTransition(
  currentStatus: AppointmentStatus,
  nextStatus: AppointmentStatus,
): boolean {
  if (currentStatus === "CONFIRMED") {
    return (
      nextStatus === "CANCELED" ||
      nextStatus === "COMPLETED" ||
      nextStatus === "NO_SHOW"
    );
  }

  if (currentStatus === "CANCELED") {
    return nextStatus === "CONFIRMED";
  }

  return false;
}

async function setAppointmentStatus(
  formData: FormData,
  nextStatus: AppointmentStatus,
): Promise<void> {
  const businessId = await requireOwnedBusinessId();
  const appointmentId = formData.get("appointmentId");

  if (typeof appointmentId !== "string" || !appointmentId) {
    return;
  }

  const appointment = await getAppointmentForBusiness({
    appointmentId,
    businessId,
  });

  if (!appointment || !canTransition(appointment.status, nextStatus)) {
    return;
  }

  await updateAppointmentStatus({
    appointmentId,
    businessId,
    status: nextStatus,
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard/clients");
}

export async function cancelAppointmentAction(
  formData: FormData,
): Promise<void> {
  await setAppointmentStatus(formData, "CANCELED");
}

export async function completeAppointmentAction(
  formData: FormData,
): Promise<void> {
  await setAppointmentStatus(formData, "COMPLETED");
}

export async function noShowAppointmentAction(
  formData: FormData,
): Promise<void> {
  await setAppointmentStatus(formData, "NO_SHOW");
}

export async function reconfirmAppointmentAction(
  formData: FormData,
): Promise<void> {
  await setAppointmentStatus(formData, "CONFIRMED");
}

export async function sendWhatsAppConfirmationAction(
  formData: FormData,
): Promise<void> {
  const businessId = await requireOwnedBusinessId();
  const appointmentId = formData.get("appointmentId");

  if (typeof appointmentId !== "string" || !appointmentId) {
    redirect("/dashboard/appointments?whatsapp=failed");
  }

  if (!isWhatsAppCloudApiConfigured()) {
    redirect("/dashboard/appointments?whatsapp=not-configured");
  }

  const appointment = await getAppointmentMessagingForBusiness({
    appointmentId,
    businessId,
  });

  const template = appointment?.business.messageTemplates[0];
  const phone = normalizePhoneToE164({ value: appointment?.client.phone });

  if (!appointment || !template?.providerTemplateName || !phone) {
    redirect("/dashboard/appointments?whatsapp=failed");
  }

  const result = await sendWhatsAppTemplateMessage({
    payload: buildBookingConfirmationTemplatePayload({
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

  revalidatePath("/dashboard/appointments");
  redirect(
    `/dashboard/appointments?whatsapp=${result.ok ? "sent" : "failed"}`,
  );
}
