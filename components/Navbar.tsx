"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useChatDrawer } from "./ChatProvider";
import { ExternalLink } from "./ExternalLink";

const SITE_URL = "https://greedyadventures.com";

const NAV_LINKS = [
  { href: "#destinations", label: "Destinations" },
  { href: "#learn", label: "Learn" },
  { href: `${SITE_URL}/blog`, label: "Blog" },
] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { openChat } = useChatDrawer();
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="nav" data-over="photo" role="banner">
      <Link className="brand" href="/">
        <Image
          src="/brand/greedy-adventures.png"
          alt="Greedy Adventures"
          width={78}
          height={36}
          className="logo-invert"
          preload
        />
      </Link>

      <nav className="nav-links" aria-label="Primary">
        {NAV_LINKS.map((link) =>
          link.href.startsWith("http") ? (
            <ExternalLink key={link.href} href={link.href}>
              {link.label}
            </ExternalLink>
          ) : (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          )
        )}
      </nav>

      <div className="nav-end">
        <div className="acct nav-menu" ref={menuRef}>
          <button
            type="button"
            className="acct-btn nav-menu-btn"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label="Menu"
            onClick={() => setMenuOpen((prev) => !prev)}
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
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          <div className="acct-menu" id={menuId} hidden={!menuOpen}>
            {NAV_LINKS.map((link) =>
              link.href.startsWith("http") ? (
                <ExternalLink
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </ExternalLink>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </a>
              )
            )}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openChat();
              }}
            >
              Contact us
            </button>
          </div>
        </div>

        <ExternalLink className="btn btn-white btn-nav" href={`${SITE_URL}/sign-in`}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6" />
          </svg>
          Sign in
        </ExternalLink>
      </div>
    </header>
  );
}
