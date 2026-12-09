"use client";

import { useChatDrawer } from "./ChatProvider";

export function ChatFab() {
  const { isOpen, openChat } = useChatDrawer();

  if (isOpen) return null;

  return (
    <button
      type="button"
      className="fab"
      aria-haspopup="dialog"
      onClick={openChat}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2" />
        <rect x="3.5" y="13" width="4" height="6" rx="1.6" />
        <rect x="16.5" y="13" width="4" height="6" rx="1.6" />
        <path d="M18.5 19v.3a2.2 2.2 0 0 1-2.2 2.2H13" />
      </svg>
      <span>Ask us anything</span>
    </button>
  );
}
