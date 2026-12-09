"use client";

import Image from "next/image";
import { useChatDrawer } from "./ChatProvider";
import { ExternalLink } from "./ExternalLink";

const SITE_URL = "https://greedyadventures.com";

const FOOTER_DESTINATIONS = [
  { slug: "pattaya", name: "Pattaya" },
  { slug: "nepal", name: "Nepal" },
  { slug: "mount-abu", name: "Mount Abu" },
  { slug: "dubai", name: "Dubai" },
  { slug: "indonesia", name: "Indonesia" },
  { slug: "russia", name: "Russia" },
];

export function Footer() {
  const { openChat } = useChatDrawer();

  return (
    <footer className="wrap footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <p className="brand-dark">
            <Image
              src="/brand/greedy-adventures.png"
              alt="Greedy Adventures"
              width={87}
              height={40}
              className="logo-invert"
            />
          </p>
        </div>

        <div>
          <h4>Destinations</h4>
          {FOOTER_DESTINATIONS.map((dest) => (
            <ExternalLink
              key={dest.slug}
              href={`${SITE_URL}/destinations/${dest.slug}`}
            >
              {dest.name}
            </ExternalLink>
          ))}
        </div>

        <div>
          <h4>Company</h4>
          <a href="#memories">Memories</a>
          <button type="button" onClick={openChat}>
            Contact us
          </button>
        </div>

        <div>
          <h4>Help</h4>
          <ExternalLink href={`${SITE_URL}/cancellations`}>
            Cancellations
          </ExternalLink>
          <ExternalLink href={`${SITE_URL}/bookings`}>My bookings</ExternalLink>
          <ExternalLink href={`${SITE_URL}/account`}>My account</ExternalLink>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Greedy Adventures</span>
        <nav aria-label="Legal">
          <ExternalLink href={`${SITE_URL}/privacy`}>Privacy</ExternalLink>
          <ExternalLink href={`${SITE_URL}/terms`}>Terms</ExternalLink>
        </nav>
        <span>By Greedy Adventures</span>
      </div>
    </footer>
  );
}
