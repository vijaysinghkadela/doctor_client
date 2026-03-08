import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { suggestFollowUp } from "@/lib/follow-up-engine";

// PUT /api/consultation/[id] — save/auto-save notes
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const consultation = await prisma.consultationNote.update({
    where: { id },
    data: {
      chiefComplaint: body.chiefComplaint,
      examination: body.examination,
      diagnosis: body.diagnosis,
      treatmentPlan: body.treatmentPlan,
      prescriptions: body.prescriptions,
      additionalNotes: body.additionalNotes,
    },
  });

  return NextResponse.json(consultation);
}

// POST /api/consultation/[id] — complete consultation
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const { vitals } = body;

  // Complete the consultation
  const consultation = await prisma.consultationNote.update({
    where: { id },
    data: { completedAt: new Date() },
    include: { appointment: { include: { patient: true } } },
  });

  // Update appointment status to COMPLETED
  await prisma.appointment.update({
    where: { id: consultation.appointmentId },
    data: { status: "COMPLETED" },
  });

  // Save vitals if provided
  if (vitals && (vitals.bloodPressure || vitals.temperature || vitals.pulse || vitals.weight || vitals.spO2)) {
    await prisma.vital.create({
      data: {
        appointmentId: consultation.appointmentId,
        patientId: consultation.appointment.patientId,
        bloodPressure: vitals.bloodPressure || null,
        temperature: vitals.temperature ? parseFloat(vitals.temperature) : null,
        pulse: vitals.pulse ? parseInt(vitals.pulse) : null,
        weight: vitals.weight ? parseFloat(vitals.weight) : null,
        spO2: vitals.spO2 ? parseInt(vitals.spO2) : null,
      },
    });
  }

  // Run follow-up suggestion engine
  const rules = await prisma.followUpRule.findMany({ where: { isActive: true } });
  const followUpSuggestion = suggestFollowUp(
    consultation.diagnosis || "",
    consultation.appointment.type,
    rules
  );

  return NextResponse.json({
    consultation,
    followUpSuggestion,
  });
}
