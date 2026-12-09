import { z } from "zod";
import { getSql } from "@/lib/db";
import {
  createIpRateLimiter,
  getClientIp,
  trimmedNameSchema,
  trimmedNoteSchema,
  trimmedPhoneSchema,
} from "@/lib/validation";

const isRateLimited = createIpRateLimiter(5, 10 * 60 * 1000);

const CallbackSchema = z.strictObject({
  name: trimmedNameSchema,
  phone: trimmedPhoneSchema,
  note: trimmedNoteSchema,
});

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
    return Response.json({ error: "Invalid request body." }, { status: 400 });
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
    console.error(
      "Callbacks API error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return Response.json(
      {
        error:
          "Could not save your callback request right now. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}
