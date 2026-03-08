// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create dev user
  const user = await prisma.user.upsert({
    where: { id: "dev-user-1" },
    update: {},
    create: {
      id: "dev-user-1",
      name: "Dr. Vinay Kali",
      email: "vinay@clinicflow.dev",
      role: "DOCTOR",
    },
  });
  console.log("✓ Created user:", user.name);

  // Create patients
  const patients = await Promise.all([
    prisma.patient.upsert({
      where: { id: "patient-1" },
      update: {},
      create: {
        id: "patient-1",
        firstName: "Rahul",
        lastName: "Sharma",
        email: "rahul.sharma@email.com",
        phone: "+91 98765 43210",
        gender: "Male",
        address: "42 MG Road, Bangalore",
        notes: "Regular checkup patient. No known allergies.",
      },
    }),
    prisma.patient.upsert({
      where: { id: "patient-2" },
      update: {},
      create: {
        id: "patient-2",
        firstName: "Priya",
        lastName: "Patel",
        email: "priya.patel@email.com",
        phone: "+91 87654 32109",
        gender: "Female",
        address: "15 Nehru Street, Mumbai",
        notes: "Diabetic. Monitor blood sugar levels.",
      },
    }),
    prisma.patient.upsert({
      where: { id: "patient-3" },
      update: {},
      create: {
        id: "patient-3",
        firstName: "Amit",
        lastName: "Kumar",
        email: "amit.kumar@email.com",
        phone: "+91 76543 21098",
        gender: "Male",
        address: "8 Gandhi Nagar, Delhi",
        notes: "Follow-up for blood pressure management.",
      },
    }),
    prisma.patient.upsert({
      where: { id: "patient-4" },
      update: {},
      create: {
        id: "patient-4",
        firstName: "Sneha",
        lastName: "Reddy",
        email: "sneha.reddy@email.com",
        phone: "+91 65432 10987",
        gender: "Female",
        address: "22 Park Avenue, Hyderabad",
      },
    }),
    prisma.patient.upsert({
      where: { id: "patient-5" },
      update: {},
      create: {
        id: "patient-5",
        firstName: "Vikram",
        lastName: "Singh",
        phone: "+91 54321 09876",
        gender: "Male",
        address: "5 Civil Lines, Jaipur",
        notes: "Asthma patient. Carries inhaler.",
      },
    }),
  ]);
  console.log(`✓ Created ${patients.length} patients`);

  // Create appointments for today and nearby days
  const today = new Date();
  const makeTime = (dayOffset, hour, min = 0) => {
    const d = new Date(today);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hour, min, 0, 0);
    return d;
  };

  // Clear old appointments
  await prisma.appointment.deleteMany({ where: { userId: "dev-user-1" } });

  const appointments = await Promise.all([
    prisma.appointment.create({
      data: {
        title: "General Checkup - Rahul",
        startTime: makeTime(0, 9, 0),
        endTime: makeTime(0, 9, 30),
        status: "CONFIRMED",
        type: "CHECKUP",
        notes: "Annual health checkup",
        patient: { connect: { id: "patient-1" } },
        user: { connect: { id: "dev-user-1" } },
      },
    }),
    prisma.appointment.create({
      data: {
        title: "Diabetes Follow-up - Priya",
        startTime: makeTime(0, 10, 0),
        endTime: makeTime(0, 10, 30),
        status: "CONFIRMED",
        type: "FOLLOW_UP",
        notes: "Review latest blood sugar reports",
        patient: { connect: { id: "patient-2" } },
        user: { connect: { id: "dev-user-1" } },
      },
    }),
    prisma.appointment.create({
      data: {
        title: "BP Consultation - Amit",
        startTime: makeTime(0, 11, 30),
        endTime: makeTime(0, 12, 0),
        status: "COMPLETED",
        type: "CONSULTATION",
        patient: { connect: { id: "patient-3" } },
        user: { connect: { id: "dev-user-1" } },
      },
    }),
    prisma.appointment.create({
      data: {
        title: "New Patient Visit - Sneha",
        startTime: makeTime(0, 14, 0),
        endTime: makeTime(0, 14, 45),
        status: "CONFIRMED",
        type: "NEW_PATIENT",
        notes: "First visit, complete intake form",
        patient: { connect: { id: "patient-4" } },
        user: { connect: { id: "dev-user-1" } },
      },
    }),
    prisma.appointment.create({
      data: {
        title: "Asthma Review - Vikram",
        startTime: makeTime(0, 15, 30),
        endTime: makeTime(0, 16, 0),
        status: "CANCELED",
        type: "FOLLOW_UP",
        notes: "Patient called to cancel",
        patient: { connect: { id: "patient-5" } },
        user: { connect: { id: "dev-user-1" } },
      },
    }),
    prisma.appointment.create({
      data: {
        title: "Checkup - Rahul",
        startTime: makeTime(1, 10, 0),
        endTime: makeTime(1, 10, 30),
        status: "CONFIRMED",
        type: "CHECKUP",
        patient: { connect: { id: "patient-1" } },
        user: { connect: { id: "dev-user-1" } },
      },
    }),
    prisma.appointment.create({
      data: {
        title: "Consultation - Priya",
        startTime: makeTime(-1, 11, 0),
        endTime: makeTime(-1, 11, 30),
        status: "COMPLETED",
        type: "CONSULTATION",
        patient: { connect: { id: "patient-2" } },
        user: { connect: { id: "dev-user-1" } },
      },
    }),
  ]);
  console.log(`✓ Created ${appointments.length} appointments`);

  console.log("\n🎉 Seed complete! Open http://localhost:3001/dashboard");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
