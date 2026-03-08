import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  updateCalendarEvent,
  deleteCalendarEvent,
} from "@/lib/google-calendar";

// GET /api/appointments/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    include: { patient: true },
  });

  if (!appointment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(appointment);
}

// PUT /api/appointments/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const { id } = await params;
  const body = await req.json();

  const existing = await prisma.appointment.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const updateData: Record<string, unknown> = {};
  if (body.title !== undefined) updateData.title = body.title;
  if (body.startTime !== undefined) updateData.startTime = new Date(body.startTime);
  if (body.endTime !== undefined) updateData.endTime = new Date(body.endTime);
  if (body.status !== undefined) updateData.status = body.status;
  if (body.type !== undefined) updateData.type = body.type;
  if (body.notes !== undefined) updateData.notes = body.notes;
  if (body.patientId !== undefined) updateData.patientId = body.patientId;

  const appointment = await prisma.appointment.update({
    where: { id },
    data: updateData,
    include: { patient: true },
  });

  // Sync to Google Calendar
  if (existing.googleEventId) {
    try {
      await updateCalendarEvent(userId, existing.googleEventId, {
        title: body.title,
        startTime: body.startTime ? new Date(body.startTime) : undefined,
        endTime: body.endTime ? new Date(body.endTime) : undefined,
        notes: body.notes,
        status: body.status,
      });
    } catch (error) {
      console.error("Google Calendar sync failed:", error);
    }
  }

  return NextResponse.json(appointment);
}

// DELETE /api/appointments/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const { id } = await params;

  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Delete from Google Calendar first
  if (appointment.googleEventId) {
    try {
      await deleteCalendarEvent(userId, appointment.googleEventId);
    } catch (error) {
      console.error("Google Calendar sync failed:", error);
    }
  }

  await prisma.appointment.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
