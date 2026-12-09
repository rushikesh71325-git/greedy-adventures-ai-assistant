import { randomInt } from "node:crypto";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { getPackagesByIds } from "@/lib/packages";
import {
  createIpRateLimiter,
  getBookingDateRangeUtc,
  getClientIp,
  trimmedNameSchema,
  trimmedNoteSchema,
  trimmedPhoneSchema,
} from "@/lib/validation";

const REF_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const MAX_REF_RETRIES = 5;
const isRateLimited = createIpRateLimiter(5, 10 * 60 * 1000);

const BookingSchema = z.strictObject({
  packageId: z.string().trim().min(1, "Package is required.").max(80),
  travelDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid date."),
  name: trimmedNameSchema,
  phone: trimmedPhoneSchema,
  note: trimmedNoteSchema,
  idempotencyKey: z
    .string()
    .trim()
    .min(8, "Invalid request key.")
    .max(64, "Invalid request key."),
  sessionId: z.string().trim().max(64).optional(),
});

function generateRef(): string {
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += REF_ALPHABET[randomInt(0, REF_ALPHABET.length)];
  }
  return out;
}

function isRefCollision(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: string; constraint?: string; message?: string };
  if (err.code !== "23505") return false;
  return (
    err.constraint === "bookings_ref_key" ||
    (typeof err.message === "string" && err.message.includes("bookings_ref_key"))
  );
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return Response.json(
      {
        error:
          "Too many booking requests from this connection. Please wait a few minutes and try again.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = BookingSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input.";
    return Response.json({ error: firstIssue }, { status: 400 });
  }

  const {
    packageId,
    travelDate,
    name,
    phone,
    note,
    idempotencyKey,
    sessionId,
  } = parsed.data;

  const { packages } = getPackagesByIds([packageId]);
  const pkg = packages[0];
  if (!pkg) {
    return Response.json({ error: "Selected package was not found." }, { status: 400 });
  }

  const { minDate, maxDate } = getBookingDateRangeUtc();
  if (travelDate < minDate || travelDate > maxDate) {
    return Response.json(
      {
        error: `Please choose a date between ${minDate} and ${maxDate} (UTC).`,
      },
      { status: 400 }
    );
  }

  const cleanNote = note && note.length > 0 ? note : null;
  const cleanSessionId = sessionId && sessionId.length > 0 ? sessionId : null;

  try {
    const sql = getSql();

    for (let attempt = 0; attempt < MAX_REF_RETRIES; attempt++) {
      const candidateRef = generateRef();
      try {
        const inserted = await sql.query(
          `INSERT INTO bookings (ref, idempotency_key, session_id, package_id, name, phone, travel_date, note)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (idempotency_key) DO NOTHING
           RETURNING ref, travel_date::text AS travel_date`,
          [
            candidateRef,
            idempotencyKey,
            cleanSessionId,
            pkg.slug,
            name,
            phone,
            travelDate,
            cleanNote,
          ]
        );

        if (inserted.length > 0) {
          const row = inserted[0] as { ref: string; travel_date: string };
          return Response.json(
            {
              ok: true,
              ref: row.ref,
              packageName: pkg.name,
              travelDate: row.travel_date,
            },
            { status: 201 }
          );
        }

        const existing = await sql.query(
          `SELECT ref, travel_date::text AS travel_date
           FROM bookings
           WHERE idempotency_key = $1
           LIMIT 1`,
          [idempotencyKey]
        );

        if (existing.length > 0) {
          const row = existing[0] as { ref: string; travel_date: string };
          return Response.json(
            {
              ok: true,
              ref: row.ref,
              packageName: pkg.name,
              travelDate: row.travel_date,
            },
            { status: 200 }
          );
        }
      } catch (err) {
        if (isRefCollision(err) && attempt < MAX_REF_RETRIES - 1) {
          continue;
        }
        throw err;
      }
    }

    return Response.json(
      {
        error:
          "Could not generate a booking reference. Please try again in a moment.",
      },
      { status: 500 }
    );
  } catch (error) {
    console.error(
      "Bookings API error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return Response.json(
      {
        error:
          "Could not save your booking request right now. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}
