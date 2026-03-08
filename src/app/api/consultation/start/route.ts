import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { NOTE_TEMPLATES } from "@/lib/follow-up-engine";

// POST /api/consultation/start — start a consultation for an appointment
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { appointmentId } = body;

  if (!appointmentId) {
    return NextResponse.json({ error: "appointmentId is required" }, { status: 400 });
  }

  // Get appointment with patient data
  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      patient: true,
      consultation: true,
    },
  });

  if (!appointment) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }

  // If already has a consultation, return it
  if (appointment.consultation) {
    const recentAppointments = await prisma.appointment.findMany({
      where: { patientId: appointment.patientId, id: { not: appointmentId } },
      orderBy: { startTime: "desc" },
      take: 5,
      include: { consultation: { select: { diagnosis: true, treatmentPlan: true } } },
    });

    const previousVitals = await prisma.vital.findMany({
      where: { patientId: appointment.patientId },
      orderBy: { recordedAt: "desc" },
      take: 5,
    });

    return NextResponse.json({
      consultation: appointment.consultation,
      patient: appointment.patient,
      appointment: { id: appointment.id, title: appointment.title, type: appointment.type, startTime: appointment.startTime },
      recentAppointments,
      previousVitals,
      template: NOTE_TEMPLATES[appointment.type] || NOTE_TEMPLATES.CHECKUP,
    });
  }

  // Create new consultation
  const template = NOTE_TEMPLATES[appointment.type] || NOTE_TEMPLATES.CHECKUP;

  const consultation = await prisma.consultationNote.create({
    data: {
      appointmentId,
      chiefComplaint: template.chiefComplaint,
      examination: template.examination,
      diagnosis: template.diagnosis,
      treatmentPlan: template.treatmentPlan,
      templateUsed: appointment.type,
    },
  });

  // Update appointment status to in-progress
  await prisma.appointment.update({
    where: { id: appointmentId },
    data: { status: "IN_PROGRESS" },
  });

  // Get patient history
  const recentAppointments = await prisma.appointment.findMany({
    where: { patientId: appointment.patientId, id: { not: appointmentId } },
    orderBy: { startTime: "desc" },
    take: 5,
    include: { consultation: { select: { diagnosis: true, treatmentPlan: true } } },
  });

  const previousVitals = await prisma.vital.findMany({
    where: { patientId: appointment.patientId },
    orderBy: { recordedAt: "desc" },
    take: 5,
  });

  return NextResponse.json({
    consultation,
    patient: appointment.patient,
    appointment: { id: appointment.id, title: appointment.title, type: appointment.type, startTime: appointment.startTime },
    recentAppointments,
    previousVitals,
    template,
  }, { status: 201 });
}
