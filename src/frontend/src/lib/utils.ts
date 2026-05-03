import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format a duration into human-readable string.
 * Omits zero-value units (e.g. "5 days, 30 minutes" not "5 days, 0 hours, 30 minutes").
 */
export function formatDuration(
  days: number,
  hours: number,
  minutes: number,
): string {
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (minutes > 0)
    parts.push(`${minutes} ${minutes === 1 ? "minute" : "minutes"}`);
  if (parts.length === 0) return "0 minutes";
  return parts.join(", ");
}

/**
 * Parse time from split HH + MM parts + optional period.
 * Returns total minutes from midnight or null if invalid.
 */
export function parseTimeParts(
  hh: string,
  mm: string,
  period?: "AM" | "PM" | "24",
): number | null {
  const h = Number.parseInt(hh, 10);
  const m = mm ? Number.parseInt(mm, 10) : 0;

  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  if (m < 0 || m > 59) return null;

  if (period === "AM" || period === "PM") {
    if (h < 1 || h > 12) return null;
    let hour = h;
    if (period === "AM" && h === 12) hour = 0;
    if (period === "PM" && h !== 12) hour = h + 12;
    return hour * 60 + m;
  }

  // 24-hour
  if (h < 0 || h > 23) return null;
  return h * 60 + m;
}

/**
 * Parse time string (HH:MM, H:MM AM/PM, etc.) → total minutes from midnight.
 * Returns null if invalid.
 */
export function parseTimeToMinutes(raw: string): number | null {
  const s = raw.trim().toUpperCase();

  // AM/PM format: 9:00 AM, 09:00AM, 9AM, etc.
  const ampm = s.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/);
  if (ampm) {
    let h = Number.parseInt(ampm[1], 10);
    const m = ampm[2] ? Number.parseInt(ampm[2], 10) : 0;
    const period = ampm[3];
    if (h < 1 || h > 12 || m < 0 || m > 59) return null;
    if (period === "AM" && h === 12) h = 0;
    if (period === "PM" && h !== 12) h += 12;
    return h * 60 + m;
  }

  // 24-hour format: 13:30, 09:00, 0:00
  const h24 = s.match(/^(\d{1,2}):(\d{2})$/);
  if (h24) {
    const h = Number.parseInt(h24[1], 10);
    const m = Number.parseInt(h24[2], 10);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  }

  return null;
}

export type DateFormat = "MDY" | "DMY";

/**
 * Parse date from split parts (p1, p2, yyyy) according to format.
 * MDY = p1 is month, p2 is day
 * DMY = p1 is day, p2 is month
 */
export function parseDateParts(
  p1: string,
  p2: string,
  yyyy: string,
  format: DateFormat = "MDY",
): Date | null {
  const a = Number.parseInt(p1, 10);
  const b = Number.parseInt(p2, 10);
  const y = Number.parseInt(yyyy, 10);

  if (Number.isNaN(a) || Number.isNaN(b) || Number.isNaN(y)) return null;
  if (y < 1 || y > 9999) return null;

  let month: number;
  let day: number;

  if (format === "MDY") {
    month = a;
    day = b;
  } else {
    day = a;
    month = b;
  }

  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;

  const d = new Date(y, month - 1, day);
  if (Number.isNaN(d.getTime())) return null;
  // Check date didn't roll over (e.g. Feb 30)
  if (d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  return d;
}

/**
 * Parse a date string (DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD) → Date object or null.
 */
export function parseDate(
  raw: string,
  format: DateFormat = "MDY",
): Date | null {
  const s = raw.trim();

  // ISO: YYYY-MM-DD
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) {
    const d = new Date(
      Number.parseInt(iso[1], 10),
      Number.parseInt(iso[2], 10) - 1,
      Number.parseInt(iso[3], 10),
    );
    if (Number.isNaN(d.getTime())) return null;
    return d;
  }

  // Slash: uses selected format
  const slash = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slash) {
    return parseDateParts(slash[1], slash[2], slash[3], format);
  }

  return null;
}

/** Format today's date as a readable string */
export function formatTodayDisplay(): string {
  const today = new Date();
  return today.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
