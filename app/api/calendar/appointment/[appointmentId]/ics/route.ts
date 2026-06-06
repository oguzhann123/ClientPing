import { NextResponse } from "next/server";
import { requireBusiness } from "@/lib/auth/guards";
import { toCalendarAppointment } from "@/lib/calendar/appointment";
import { buildIcsContent, icsFileName } from "@/lib/calendar/ics";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

type AppointmentIcsRouteProps = {
  params: Promise<{ appointmentId: string }>;
};

export async function GET(
  _request: Request,
  { params }: AppointmentIcsRouteProps,
) {
  const { business } = await requireBusiness();
  const { appointmentId } = await params;

  if (!appointmentId) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const appointment = await prisma.appointment.findFirst({
    where: { id: appointmentId, businessId: business.id },
    select: {
      startsAt: true,
      endsAt: true,
      customerNote: true,
      business: { select: { name: true, timezone: true } },
      client: { select: { name: true } },
      service: { select: { name: true } },
      staff: { select: { name: true } },
    },
  });

  if (!appointment) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const calendarAppointment = toCalendarAppointment(appointment);

  return new NextResponse(buildIcsContent(calendarAppointment), {
    headers: {
      "Content-Disposition": `attachment; filename="${icsFileName(calendarAppointment)}"`,
      "Content-Type": "text/calendar; charset=utf-8",
    },
  });
}
