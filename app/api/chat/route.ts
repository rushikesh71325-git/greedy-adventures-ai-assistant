import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  hasToolCall,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { matchFixedReply } from "@/lib/fixed-replies";
import { getSystemPrompt } from "@/lib/knowledge";
import { getMediaById, getPackagesByIds } from "@/lib/packages";

export const maxDuration = 30;

const MAX_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 2000;
const MAX_TOTAL_CHARS = 12000;

function createFixedTextResponse(text: string): Response {
  const partId = "fixed-text";
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      writer.write({ type: "text-start", id: partId });
      writer.write({ type: "text-delta", id: partId, delta: text });
      writer.write({ type: "text-end", id: partId });
    },
  });
  return createUIMessageStreamResponse({ stream });
}

function getMessageTextLength(message: UIMessage): number {
  if (!Array.isArray(message.parts)) return 0;
  let len = 0;
  for (const part of message.parts) {
    if (part && part.type === "text" && typeof part.text === "string") {
      len += part.text.length;
    }
  }
  return len;
}

function isRateLimitError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const record = error as { statusCode?: number; status?: number; message?: string };
  if (record.statusCode === 429 || record.status === 429) return true;
  const msg = typeof record.message === "string" ? record.message.toLowerCase() : "";
  return msg.includes("429") || msg.includes("rate limit") || msg.includes("quota");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { messages?: UIMessage[] };

    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return Response.json(
        { error: "Please enter a message before sending." },
        { status: 400 }
      );
    }

    if (body.messages.length > MAX_MESSAGES) {
      return Response.json(
        {
          error:
            "This conversation has reached its limit. Please start a new chat or request a callback.",
        },
        { status: 400 }
      );
    }

    let totalChars = 0;
    for (const msg of body.messages) {
      const len = getMessageTextLength(msg);
      if (len > MAX_MESSAGE_CHARS) {
        return Response.json(
          {
            error: `Please keep each message under ${MAX_MESSAGE_CHARS} characters.`,
          },
          { status: 400 }
        );
      }
      totalChars += len;
    }

    if (totalChars > MAX_TOTAL_CHARS) {
      return Response.json(
        {
          error:
            "This conversation is getting long. Please start a new chat or request a callback.",
        },
        { status: 400 }
      );
    }

    const fixedReply = matchFixedReply(body.messages);
    if (fixedReply) {
      return createFixedTextResponse(fixedReply);
    }

    const modelMessages = await convertToModelMessages(body.messages);

    const result = streamText({
      model: google("gemini-3.5-flash-lite"),
      system: getSystemPrompt(),
      messages: modelMessages,
      abortSignal: request.signal,
      stopWhen: [stepCountIs(3), hasToolCall("proposeBooking")],
      tools: {
        showPackages: tool({
          description:
            "Render package cards for one or more valid package IDs from packages.json.",
          inputSchema: z.object({
            ids: z
              .array(z.string().min(1))
              .min(1)
              .max(6)
              .describe("Array of valid package slugs from packages.json"),
          }),
          execute: async ({ ids }) => {
            const { packages, unknownIds } = getPackagesByIds(ids);
            if (unknownIds.length > 0 || packages.length === 0) {
              return {
                error: `Unknown package id(s): ${unknownIds.join(", ") || "none"}`,
              };
            }
            return { packages };
          },
        }),
        comparePackages: tool({
          description:
            "Render a side-by-side comparison card for 2 or 3 valid package IDs from packages.json.",
          inputSchema: z.object({
            ids: z
              .array(z.string().min(1))
              .min(2)
              .max(3)
              .describe("2 or 3 valid package slugs from packages.json"),
          }),
          execute: async ({ ids }) => {
            const { packages, unknownIds } = getPackagesByIds(ids);
            if (unknownIds.length > 0 || packages.length < 2) {
              return {
                error: `Unknown or insufficient package id(s): ${unknownIds.join(", ") || "need at least 2"}`,
              };
            }
            return { packages };
          },
        }),
        showMedia: tool({
          description:
            "Show a verified photo or video reel from public/ by its valid reel ID or package ID.",
          inputSchema: z.object({
            id: z
              .string()
              .min(1)
              .describe("Valid reel ID from reels.json or package slug from packages.json"),
          }),
          execute: async ({ id }) => {
            const media = getMediaById(id);
            if (!media) {
              return { error: `Unknown media id: ${id}` };
            }
            return { media };
          },
        }),
        proposeBooking: tool({
          description:
            "Show a booking request card for a valid packageId from packages.json. Nothing is saved until the visitor clicks Confirm.",
          inputSchema: z.object({
            packageId: z
              .string()
              .min(1)
              .describe("Valid package slug from packages.json"),
          }),
          execute: async ({ packageId }) => {
            const { packages } = getPackagesByIds([packageId]);
            const pkg = packages[0];
            if (!pkg) {
              return { error: `Unknown package id: ${packageId}` };
            }
            return { package: pkg };
          },
        }),
        requestCallback: tool({
          description:
            "Show a callback request card in the chat so the user can leave their name and phone number for a real person to call them back.",
          inputSchema: z.object({
            reason: z
              .string()
              .max(200)
              .optional()
              .describe("Short context for why a human callback is helpful"),
          }),
          execute: async ({ reason }) => ({
            showCallbackCard: true,
            reason: reason ?? null,
          }),
        }),
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    if (isRateLimitError(error)) {
      return Response.json(
        {
          error:
            "We're getting lots of questions right now — please try again in a moment, or leave your number and we'll call you back.",
        },
        { status: 429 }
      );
    }

    console.error(
      "Chat API error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return Response.json(
      {
        error:
          "Sorry, something went wrong on our side. Please try again, or leave your number and a real person will call you back.",
      },
      { status: 500 }
    );
  }
}
