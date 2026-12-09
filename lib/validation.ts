import { z } from "zod";

const PHONE_PATTERN = /^\+?[\d\s().-]{7,25}$/;

export const trimmedNameSchema = z
  .string()
  .trim()
  .min(1, "Please enter your name.")
  .max(120, "Name must be 120 characters or fewer.");

export const trimmedPhoneSchema = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number.")
  .max(30, "Phone number must be 30 characters or fewer.")
  .refine(
    (val) => {
      const digits = val.replace(/\D/g, "");
      return PHONE_PATTERN.test(val) && digits.length >= 7 && digits.length <= 15;
    },
    { message: "Please enter a valid phone number." }
  );

export const trimmedNoteSchema = z
  .string()
  .trim()
  .max(500, "Note must be 500 characters or fewer.")
  .optional();

/**
 * Fixed UTC date window for booking requests:
 * earliest = tomorrow (UTC), latest = 12 calendar months from today (UTC).
 */
export function getBookingDateRangeUtc(now: Date = new Date()): {
  minDate: string;
  maxDate: string;
} {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const d = now.getUTCDate();

  const tomorrow = new Date(Date.UTC(y, m, d + 1));

  // Clamp day to last day of target month (e.g. Feb 29 -> Feb 28 next year)
  const targetYear = y + 1;
  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, m + 1, 0)).getUTCDate();
  const maxDay = Math.min(d, lastDayOfTargetMonth);
  const max = new Date(Date.UTC(targetYear, m, maxDay));

  return {
    minDate: tomorrow.toISOString().slice(0, 10),
    maxDate: max.toISOString().slice(0, 10),
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

export function createIpRateLimiter(
  maxRequests: number = 5,
  windowMs: number = 10 * 60 * 1000
): (ip: string) => boolean {
  const hits = new Map<string, number[]>();

  return (ip: string) => {
    const now = Date.now();
    const recent = (hits.get(ip) ?? []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxRequests) {
      hits.set(ip, recent);
      return true;
    }
    recent.push(now);
    hits.set(ip, recent);
    return false;
  };
}
