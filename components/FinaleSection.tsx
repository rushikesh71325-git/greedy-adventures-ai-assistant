"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useChatDrawer } from "./ChatProvider";

export function FinaleSection({ children }: { children?: ReactNode }) {
  const { openChat } = useChatDrawer();

  return (
    <section className="finale">
      <Image
        src="/images/finale/finale.jpg"
        alt=""
        width={2400}
        height={1600}
        sizes="(max-width: 600px) 100vw, 60vw"
        className="finale-bg"
      />
      <div className="wrap finale-cta">
        <h2>
          Nervous? <br />
          Good. <br />
          Ask away.
        </h2>
        <p>
          The questions first-timers ask most. Anything else, leave <br />
          your number and a real person calls you back.
        </p>
        <button
          type="button"
          className="btn btn-dark btn-wa"
          onClick={openChat}
        >
          <span className="roll" data-label="Ask us anything">
            <span className="roll-text">Ask us anything</span>
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.5 11.6c0 4.1-3.8 7.4-8.5 7.4-1.1 0-2.2-.2-3.2-.5L4 20l1.3-3.6c-1.1-1.3-1.8-3-1.8-4.8 0-4.1 3.8-7.4 8.5-7.4s8.5 3.3 8.5 7.4Z" />
          </svg>
        </button>
      </div>
      {children}
    </section>
  );
}
