import { z } from "zod";
import { getSql } from "@/lib/db";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const ipHits = new Map<string, number[]>();

const PHONE_PATTERN = /^\+?[\d\s().-]{7,25}$/;

const CallbackSchema = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(120, "Name must be 120 characters or fewer."),
  phone: z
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
    ),
  note: z
    .string()
    .trim()
    .max(500, "Note must be 500 characters or fewer.")
    .optional(),
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return Response.json(
      {
        error:
          "Too many callback requests from this connection. Please wait a few minutes and try again.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const parsed = CallbackSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input.";
    return Response.json({ error: firstIssue }, { status: 400 });
  }

  const { name, phone, note } = parsed.data;
  const cleanNote = note && note.length > 0 ? note : null;

  try {
    const sql = getSql();
    const rows = await sql.query(
      "INSERT INTO callbacks (name, phone, note, source) VALUES ($1, $2, $3, 'chat_widget') RETURNING id",
      [name, phone, cleanNote]
    );
    const id = (rows[0] as { id?: string | number } | undefined)?.id ?? null;

    return Response.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    console.error("Callbacks API error:", error);
    return Response.json(
      {
        error:
          "Could not save your callback request right now. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}
