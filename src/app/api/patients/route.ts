import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/patients
export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get("search");

  const patients = await prisma.patient.findMany({
    where: search
      ? {
          OR: [
            { firstName: { contains: search } },
            { lastName: { contains: search } },
            { email: { contains: search } },
            { phone: { contains: search } },
          ],
        }
      : undefined,
    include: {
      _count: { select: { appointments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(patients);
}

// POST /api/patients
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { firstName, lastName, email, phone, dateOfBirth, gender, address, notes } = body;

  if (!firstName || !lastName) {
    return NextResponse.json(
      { error: "First name and last name are required" },
      { status: 400 }
    );
  }

  const patient = await prisma.patient.create({
    data: {
      firstName,
      lastName,
      email: email || null,
      phone: phone || null,
      dateOfBirth: dateOfBirth || null,
      gender: gender || null,
      address: address || null,
      notes: notes || null,
    },
  });

  return NextResponse.json(patient, { status: 201 });
}
