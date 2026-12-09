"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ChatMediaItem, PackageItem } from "@/lib/packages";
import {
  BookingCard,
  ChatMediaCard,
  ChatPackagesCard,
  ComparePackagesCard,
} from "./ChatCards";
import { useChatDrawer } from "./ChatProvider";

function CallbackCard({ initialNote }: { initialNote?: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState(initialNote ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting || submitted) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const payload: { name: string; phone: string; note?: string } = {
        name: name.trim(),
        phone: phone.trim(),
      };
      const trimmedNote = note.trim();
      if (trimmedNote) {
        payload.note = trimmedNote;
      }

      const res = await fetch("/api/callbacks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setErrorMsg(
          data.error ?? "Could not send your request. Please check your details."
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg("Network error. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="ga-cb-card ga-cb-done" role="status">
        <strong>Callback requested</strong>
        <p>
          Thanks, {name.trim()}. A real person from our team will call you back
          at {phone.trim()}.
        </p>
      </div>
    );
  }

  return (
    <form className="ga-cb-card" onSubmit={handleSubmit}>
      <div className="ga-cb-head">
        <strong>Request a call back</strong>
        <span>Leave your number and a real person calls you back.</span>
      </div>

      <label className="ga-cb-field">
        <span>Name</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          maxLength={120}
          required
          disabled={submitting}
        />
      </label>

      <label className="ga-cb-field">
        <span>Phone number</span>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+971 50 123 4567"
          maxLength={30}
          required
          disabled={submitting}
        />
      </label>

      <label className="ga-cb-field">
        <span>Note (optional)</span>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Destination, preferred date, or question"
          maxLength={500}
          rows={2}
          disabled={submitting}
        />
      </label>

      {errorMsg && (
        <p className="ga-cb-error" role="alert">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        className="btn btn-dark ga-cb-submit"
        disabled={submitting}
      >
        {submitting ? "Sending..." : "Request call back"}
      </button>
    </form>
  );
}

function getFriendlyErrorMessage(error: Error | undefined): string | null {
  if (!error) return null;
  const raw = error.message;
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed.error) return parsed.error;
  } catch {
    // plain text error message
  }
  if (raw.includes("429")) {
    return "We're getting lots of questions right now — please try again in a moment, or leave your number below.";
  }
  return "Sorry, something went wrong on our side. Please try again, or leave your number and we'll call you back.";
}

export function ChatWidget() {
  const { isOpen, closeChat } = useChatDrawer();
  const sessionIdRef = useRef<string | null>(null);
  const getSessionId = useCallback(() => {
    if (!sessionIdRef.current) {
      sessionIdRef.current = crypto.randomUUID();
    }
    return sessionIdRef.current;
  }, []);
  const [input, setInput] = useState("");
  const [showManualCallback, setShowManualCallback] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const transport = useMemo(
    () => new DefaultChatTransport({ api: "/api/chat" }),
    []
  );

  const { messages, sendMessage, status, error } = useChat({ transport });

  const isBusy = status === "submitted" || status === "streaming";
  const friendlyError = getFriendlyErrorMessage(error);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeChat();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeChat]);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, showManualCallback, friendlyError]);

  if (!isOpen) return null;

  function handleSend(event: FormEvent) {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isBusy) return;
    setInput("");
    void sendMessage({ text: trimmed });
  }

  return (
    <aside
      className="ga-chat-panel"
      role="dialog"
      aria-label="Greedy Adventures Assistant"
      aria-modal="false"
    >
      <header className="ga-chat-head">
        <div>
          <h2>Ask Greedy Adventures</h2>
          <p>Jumps, courses, prices &amp; policies</p>
        </div>
        <div className="ga-chat-head-actions">
          <button
            type="button"
            className="ga-chat-cb-btn"
            onClick={() => setShowManualCallback((prev) => !prev)}
            aria-expanded={showManualCallback}
          >
            {showManualCallback ? "Hide callback" : "Call me back"}
          </button>
          <button
            type="button"
            className="ga-chat-close"
            onClick={closeChat}
            aria-label="Close chat"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      </header>

      <div className="ga-chat-body" ref={listRef}>
        {messages.length === 0 && !showManualCallback && (
          <div className="ga-chat-empty">
            <p>
              Ask about tandem jumps in Dubai, Pattaya, Mount Abu, or Nepal, solo
              AFF / A License courses, or weather and cancellation rules.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`ga-chat-msg ga-chat-msg-${message.role}`}
          >
            {message.parts.map((part, index) => {
              if (part.type === "text") {
                return (
                  <div key={index} className="ga-chat-bubble">
                    {part.text}
                  </div>
                );
              }
              if (part.type === "tool-showPackages") {
                if (part.state !== "output-available") return null;
                const output = part.output as {
                  packages?: PackageItem[];
                  error?: string;
                };
                if (output?.error || !output?.packages?.length) return null;
                return (
                  <ChatPackagesCard key={index} packages={output.packages} />
                );
              }
              if (part.type === "tool-comparePackages") {
                if (part.state !== "output-available") return null;
                const output = part.output as {
                  packages?: PackageItem[];
                  error?: string;
                };
                if (output?.error || !output?.packages || output.packages.length < 2) {
                  return null;
                }
                return (
                  <ComparePackagesCard key={index} packages={output.packages} />
                );
              }
              if (part.type === "tool-showMedia") {
                if (part.state !== "output-available") return null;
                const output = part.output as {
                  media?: ChatMediaItem;
                  error?: string;
                };
                if (output?.error || !output?.media) return null;
                return <ChatMediaCard key={index} media={output.media} />;
              }
              if (part.type === "tool-proposeBooking") {
                if (part.state !== "output-available") return null;
                const output = part.output as {
                  package?: PackageItem;
                  error?: string;
                };
                if (output?.error || !output?.package) return null;
                return (
                  <BookingCard
                    key={index}
                    pkg={output.package}
                    getSessionId={getSessionId}
                  />
                );
              }
              if (part.type === "tool-requestCallback") {
                const toolInput = (part.input ?? {}) as { reason?: string };
                return (
                  <CallbackCard
                    key={index}
                    initialNote={toolInput.reason}
                  />
                );
              }
              return null;
            })}
          </div>
        ))}

        {isBusy && (
          <div className="ga-chat-msg ga-chat-msg-assistant">
            <div className="ga-chat-bubble ga-chat-typing">Thinking...</div>
          </div>
        )}

        {friendlyError && (
          <div className="ga-chat-error" role="alert">
            <p>{friendlyError}</p>
            {!showManualCallback && (
              <button
                type="button"
                className="ga-chat-cb-btn"
                onClick={() => setShowManualCallback(true)}
              >
                Leave your number
              </button>
            )}
          </div>
        )}

        {showManualCallback && <CallbackCard />}
      </div>

      <form className="ga-chat-foot" onSubmit={handleSend}>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about a jump, price, or policy..."
          maxLength={2000}
          disabled={isBusy}
          aria-label="Your message"
        />
        <button
          type="submit"
          className="btn btn-dark ga-chat-send"
          disabled={isBusy || !input.trim()}
        >
          Send
        </button>
      </form>
    </aside>
  );
}
