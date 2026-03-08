import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from "date-fns";

// DEV MODE: mock userId for testing
const DEV_USER_ID = "dev-user-1";

// GET /api/appointments
export async function GET(req: NextRequest) {
  const dateParam = req.nextUrl.searchParams.get("date");
  const view = (req.nextUrl.searchParams.get("view") || "week") as "day" | "week" | "month";
  const date = dateParam ? new Date(dateParam) : new Date();

  let start: Date, end: Date;
  switch (view) {
    case "day":
      start = startOfDay(date);
      end = endOfDay(date);
      break;
    case "week":
      start = startOfWeek(date, { weekStartsOn: 1 });
      end = endOfWeek(date, { weekStartsOn: 1 });
      break;
    case "month":
      start = startOfMonth(date);
      end = endOfMonth(date);
      break;
  }

  const appointments = await prisma.appointment.findMany({
    where: {
      userId: DEV_USER_ID,
      startTime: { gte: start },
      endTime: { lte: end },
    },
    include: {
      patient: { select: { firstName: true, lastName: true, phone: true } },
    },
    orderBy: { startTime: "asc" },
  });

  return NextResponse.json(appointments);
}

// POST /api/appointments
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, startTime, endTime, patientId, notes, type, status } = body;

  if (!title || !startTime || !endTime || !patientId) {
    return NextResponse.json(
      { error: "Title, start time, end time, and patient are required" },
      { status: 400 }
    );
  }

  const appointment = await prisma.appointment.create({
    data: {
      title,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      notes: notes || null,
      type: type || "CHECKUP",
      status: status || "CONFIRMED",
      patient: { connect: { id: patientId } },
      user: { connect: { id: DEV_USER_ID } },
    },
    include: { patient: true },
  });

  return NextResponse.json(appointment, { status: 201 });
}
