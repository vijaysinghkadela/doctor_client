import {
  format,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  addDays,
  addWeeks,
  addMonths,
  isSameDay,
  parseISO,
} from "date-fns";

export {
  format,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  addDays,
  addWeeks,
  addMonths,
  isSameDay,
  parseISO,
};

export function getDateRange(
  date: Date,
  view: "day" | "week" | "month"
): { start: Date; end: Date } {
  switch (view) {
    case "day":
      return { start: startOfDay(date), end: endOfDay(date) };
    case "week":
      return {
        start: startOfWeek(date, { weekStartsOn: 1 }),
        end: endOfWeek(date, { weekStartsOn: 1 }),
      };
    case "month":
      return { start: startOfMonth(date), end: endOfMonth(date) };
  }
}

export function formatTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "h:mm a");
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "MMM d, yyyy");
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, "MMM d");
}

export function cn(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export const APPOINTMENT_STATUSES = [
  "CONFIRMED",
  "CANCELED",
  "RESCHEDULED",
  "COMPLETED",
  "NO_SHOW",
] as const;

export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const APPOINTMENT_TYPES = [
  "CHECKUP",
  "FOLLOW_UP",
  "CONSULTATION",
  "EMERGENCY",
  "PROCEDURE",
] as const;

export type AppointmentType = (typeof APPOINTMENT_TYPES)[number];

export const STATUS_COLORS: Record<string, string> = {
  CONFIRMED: "#10b981",
  CANCELED: "#ef4444",
  RESCHEDULED: "#f59e0b",
  COMPLETED: "#6366f1",
  NO_SHOW: "#6b7280",
};

export const TYPE_COLORS: Record<string, string> = {
  CHECKUP: "#3b82f6",
  FOLLOW_UP: "#8b5cf6",
  CONSULTATION: "#06b6d4",
  EMERGENCY: "#ef4444",
  PROCEDURE: "#f97316",
};
