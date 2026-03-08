import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { listCalendarEvents } from "@/lib/google-calendar";

// GET /api/calendar/events — fetch Google Calendar events
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  const start = req.nextUrl.searchParams.get("start");
  const end = req.nextUrl.searchParams.get("end");

  if (!start || !end) {
    return NextResponse.json(
      { error: "Start and end dates are required" },
      { status: 400 }
    );
  }

  try {
    const events = await listCalendarEvents(
      userId,
      new Date(start),
      new Date(end)
    );
    return NextResponse.json(events);
  } catch (error) {
    console.error("Failed to fetch calendar events:", error);
    return NextResponse.json(
      { error: "Failed to fetch calendar events" },
      { status: 500 }
    );
  }
}
