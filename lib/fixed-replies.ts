import type { UIMessage } from "ai";

// Narrow, deliberate allowlist for deterministic replies.
// We match specific intent phrases rather than bare words ("phone", "email",
// "whatsapp", "booking confirmed") so normal questions like "is my phone allowed"
// or "what is the phone number" still reach the model.
export const FIXED_REPLIES: ReadonlyArray<{
  keywords: string[];
  reply: string;
}> = [
  {
    keywords: [
      "will you whatsapp",
      "will you email",
      "will you call",
      "will you text",
      "will you message",
      "will someone call",
      "how will you contact",
      "how will you reach",
      "which channel",
      "contact me by",
      "by whatsapp",
      "on whatsapp",
    ],
    reply:
      "Our team will be in touch to confirm your date. I can't say which channel they'll use.",
  },
  {
    keywords: [
      "is my booking confirmed",
      "is it confirmed",
      "booking status",
      "confirmation status",
      "has my booking been confirmed",
    ],
    reply:
      "Your request has been received and isn't confirmed yet. Our team will confirm the date. I can't see its status.",
  },
];

export function getLatestUserText(messages: UIMessage[]): string {
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user" || !Array.isArray(last.parts)) return "";
  return last.parts
    .filter(
      (part): part is { type: "text"; text: string } =>
        Boolean(part) && part.type === "text" && typeof part.text === "string"
    )
    .map((part) => part.text)
    .join(" ");
}

export function matchFixedReply(messages: UIMessage[]): string | null {
  const text = getLatestUserText(messages).toLowerCase();
  if (!text) return null;
  for (const entry of FIXED_REPLIES) {
    if (entry.keywords.some((kw) => text.includes(kw))) {
      return entry.reply;
    }
  }
  return null;
}
