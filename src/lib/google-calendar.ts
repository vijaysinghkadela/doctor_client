import { google, calendar_v3 } from "googleapis";
import { prisma } from "./prisma";

export async function getCalendarClient(userId: string) {
  const account = await prisma.account.findFirst({
    where: { userId, provider: "google" },
  });

  if (!account?.access_token) {
    throw new Error("No Google account linked or missing access token");
  }

  const oauth2 = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );

  oauth2.setCredentials({
    access_token: account.access_token,
    refresh_token: account.refresh_token,
  });

  // Handle token refresh
  oauth2.on("tokens", async (tokens) => {
    if (tokens.access_token) {
      await prisma.account.update({
        where: { id: account.id },
        data: {
          access_token: tokens.access_token,
          expires_at: tokens.expiry_date
            ? Math.floor(tokens.expiry_date / 1000)
            : undefined,
        },
      });
    }
  });

  return google.calendar({ version: "v3", auth: oauth2 });
}

export async function createCalendarEvent(
  userId: string,
  appointment: {
    title: string;
    startTime: Date;
    endTime: Date;
    notes?: string | null;
    patientName?: string;
  }
): Promise<string | null> {
  try {
    const calendar = await getCalendarClient(userId);
    const event = await calendar.events.insert({
      calendarId: "primary",
      requestBody: {
        summary: appointment.title,
        description: [
          appointment.patientName
            ? `Patient: ${appointment.patientName}`
            : "",
          appointment.notes || "",
        ]
          .filter(Boolean)
          .join("\n"),
        start: { dateTime: appointment.startTime.toISOString() },
        end: { dateTime: appointment.endTime.toISOString() },
        colorId: "9", // Blueberry
        reminders: {
          useDefault: false,
          overrides: [
            { method: "popup", minutes: 30 },
            { method: "popup", minutes: 10 },
          ],
        },
      },
    });
    return event.data.id || null;
  } catch (error) {
    console.error("Failed to create Google Calendar event:", error);
    return null;
  }
}

export async function updateCalendarEvent(
  userId: string,
  googleEventId: string,
  updates: {
    title?: string;
    startTime?: Date;
    endTime?: Date;
    notes?: string | null;
    status?: string;
  }
): Promise<boolean> {
  try {
    const calendar = await getCalendarClient(userId);
    const requestBody: calendar_v3.Schema$Event = {};

    if (updates.title) requestBody.summary = updates.title;
    if (updates.notes !== undefined) requestBody.description = updates.notes || "";
    if (updates.startTime)
      requestBody.start = { dateTime: updates.startTime.toISOString() };
    if (updates.endTime)
      requestBody.end = { dateTime: updates.endTime.toISOString() };
    if (updates.status === "CANCELED") requestBody.status = "cancelled";

    await calendar.events.patch({
      calendarId: "primary",
      eventId: googleEventId,
      requestBody,
    });
    return true;
  } catch (error) {
    console.error("Failed to update Google Calendar event:", error);
    return false;
  }
}

export async function deleteCalendarEvent(
  userId: string,
  googleEventId: string
): Promise<boolean> {
  try {
    const calendar = await getCalendarClient(userId);
    await calendar.events.delete({
      calendarId: "primary",
      eventId: googleEventId,
    });
    return true;
  } catch (error) {
    console.error("Failed to delete Google Calendar event:", error);
    return false;
  }
}

export async function listCalendarEvents(
  userId: string,
  timeMin: Date,
  timeMax: Date
): Promise<calendar_v3.Schema$Event[]> {
  try {
    const calendar = await getCalendarClient(userId);
    const response = await calendar.events.list({
      calendarId: "primary",
      timeMin: timeMin.toISOString(),
      timeMax: timeMax.toISOString(),
      singleEvents: true,
      orderBy: "startTime",
    });
    return response.data.items || [];
  } catch (error) {
    console.error("Failed to list Google Calendar events:", error);
    return [];
  }
}
