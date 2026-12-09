"use client";

import Image from "next/image";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { ChatMediaItem, PackageItem } from "@/lib/packages";
import { getBookingDateRangeUtc } from "@/lib/validation";
import { ExternalLink } from "./ExternalLink";
import { PackageCard } from "./PackageCard";

export function ChatPackagesCard({ packages }: { packages: PackageItem[] }) {
  return (
    <div className="ga-chat-cards">
      {packages.map((pkg) => (
        <PackageCard key={pkg.slug} item={pkg} inChat />
      ))}
    </div>
  );
}

export function ComparePackagesCard({ packages }: { packages: PackageItem[] }) {
  return (
    <div className="ga-compare-card">
      <div className="ga-compare-grid">
        {packages.map((pkg) => (
          <div key={pkg.slug} className="ga-compare-col">
            <div className="ga-compare-top">
              <span className="ga-compare-loc">
                <Image
                  className="flag"
                  src={pkg.flag}
                  alt=""
                  width={18}
                  height={13}
                />
                {pkg.location}
              </span>
              <h4>{pkg.name}</h4>
              <p className="ga-compare-price">
                From <strong>{pkg.priceDisplay}</strong>
              </p>
              {pkg.destinationCardPrice && (
                <p className="ga-compare-note">
                  Homepage card: {pkg.destinationCardPrice}
                  {pkg.destinationCardAltitude
                    ? ` (${pkg.destinationCardAltitude})`
                    : ""}
                </p>
              )}
            </div>

            <dl className="ga-compare-specs">
              <div>
                <dt>Duration</dt>
                <dd>{pkg.duration}</dd>
              </div>
              {pkg.altitude && (
                <div>
                  <dt>Altitude</dt>
                  <dd>{pkg.altitude}</dd>
                </div>
              )}
              {pkg.ageLimit && (
                <div>
                  <dt>Age limit</dt>
                  <dd>{pkg.ageLimit}</dd>
                </div>
              )}
              {pkg.weightLimit && (
                <div>
                  <dt>Weight limit</dt>
                  <dd>{pkg.weightLimit}</dd>
                </div>
              )}
              {pkg.included && pkg.included.length > 0 && (
                <div>
                  <dt>Included</dt>
                  <dd>{pkg.included.join(", ")}</dd>
                </div>
              )}
            </dl>

            <ExternalLink
              href={pkg.url}
              className="ga-card-link"
              aria-label={`View ${pkg.name} on the Greedy Adventures site`}
            >
              View
            </ExternalLink>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChatMediaCard({ media }: { media: ChatMediaItem }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  if (media.kind === "photo") {
    return (
      <figure className="ga-media-card">
        <div className="ga-media-frame">
          <Image
            src={media.image}
            alt={media.alt}
            width={520}
            height={650}
            sizes="(max-width: 600px) 85vw, 340px"
          />
        </div>
        <figcaption className="ga-media-cap">
          <strong>{media.title}</strong>
          <span>{media.caption}</span>
        </figcaption>
      </figure>
    );
  }

  function togglePlay() {
    const video = videoRef.current;
    if (!video || media.kind !== "video") return;

    if (!video.getAttribute("src")) {
      video.src = media.video;
    }

    if (video.paused) {
      void video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  const label = `${media.title} in ${media.countryName}: ${media.caption}`;

  return (
    <figure className="ga-media-card">
      <div className="ga-media-video-wrap">
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          poster={media.poster}
          aria-label={label}
        />
        <button
          type="button"
          className="ga-media-play"
          onClick={togglePlay}
          aria-pressed={isPlaying}
          aria-label={isPlaying ? `Pause ${label}` : `Play ${label}`}
        >
          {isPlaying ? "Pause" : "Play video"}
        </button>
      </div>
      <figcaption className="ga-media-cap">
        <strong>
          {media.title} · {media.countryName}
        </strong>
        <span>{media.caption}</span>
      </figcaption>
    </figure>
  );
}

interface BookingConfirmation {
  ref: string;
  packageName: string;
  travelDate: string;
}

export function BookingCard({
  pkg,
  getSessionId,
}: {
  pkg: PackageItem;
  getSessionId?: () => string;
}) {
  const { minDate, maxDate } = getBookingDateRangeUtc();
  const idempotencyKeyRef = useRef<string | null>(null);
  const [travelDate, setTravelDate] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    null
  );

  useEffect(() => {
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = crypto.randomUUID();
    }
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting || confirmation) return;

    setSubmitting(true);
    setErrorMsg(null);

    const idempotencyKey =
      idempotencyKeyRef.current ??
      (idempotencyKeyRef.current = crypto.randomUUID());
    const sessionId = getSessionId?.();

    try {
      const payload: {
        packageId: string;
        travelDate: string;
        name: string;
        phone: string;
        note?: string;
        idempotencyKey: string;
        sessionId?: string;
      } = {
        packageId: pkg.slug,
        travelDate,
        name: name.trim(),
        phone: phone.trim(),
        idempotencyKey,
      };
      const trimmedNote = note.trim();
      if (trimmedNote) {
        payload.note = trimmedNote;
      }
      if (sessionId) {
        payload.sessionId = sessionId;
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        ref?: string;
        packageName?: string;
        travelDate?: string;
        error?: string;
      };

      if (!res.ok || !data.ref) {
        setErrorMsg(
          data.error ?? "Could not send your request. Please check your details."
        );
        return;
      }

      setConfirmation({
        ref: data.ref,
        packageName: data.packageName ?? pkg.name,
        travelDate: data.travelDate ?? travelDate,
      });
    } catch {
      setErrorMsg("Network error. Please try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div className="ga-cb-card ga-cb-done ga-book-done" role="status">
        <strong>Request received. Our team will confirm your date.</strong>
        <dl className="ga-book-confirm-list">
          <div>
            <dt>Reference</dt>
            <dd>{confirmation.ref}</dd>
          </div>
          <div>
            <dt>Package</dt>
            <dd>{confirmation.packageName}</dd>
          </div>
          <div>
            <dt>{pkg.type === "course" ? "Start date" : "Date"}</dt>
            <dd>{confirmation.travelDate}</dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <form className="ga-cb-card ga-book-card" onSubmit={handleSubmit}>
      <div className="ga-book-summary">
        <div className="ga-book-sum-head">
          <span className="ga-compare-loc">
            <Image
              className="flag"
              src={pkg.flag}
              alt=""
              width={18}
              height={13}
            />
            {pkg.location}
          </span>
          <span className="ga-book-dur">{pkg.duration}</span>
        </div>
        <strong>{pkg.name}</strong>
        <p className="ga-compare-price">
          From <strong>{pkg.priceDisplay}</strong>
        </p>
        {pkg.destinationCardPrice && (
          <p className="ga-compare-note">
            Homepage card: {pkg.destinationCardPrice}
            {pkg.destinationCardAltitude
              ? ` (${pkg.destinationCardAltitude})`
              : ""}
          </p>
        )}
        <p className="ga-book-instruction">
          Pick a date, add your details and press Confirm. Your request is saved
          only after you confirm.
        </p>
      </div>

      <label className="ga-cb-field">
        <span>{pkg.type === "course" ? "Start date" : "Preferred date"}</span>
        <input
          type="date"
          value={travelDate}
          min={minDate}
          max={maxDate}
          onChange={(e) => setTravelDate(e.target.value)}
          required
          disabled={submitting}
        />
      </label>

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
          placeholder="Participants, preferred time, or questions"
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
        {submitting ? "Sending..." : "Confirm"}
      </button>
    </form>
  );
}
