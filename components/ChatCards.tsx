"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { ChatMediaItem, PackageItem } from "@/lib/packages";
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

            <ExternalLink href={pkg.url} className="ga-card-link">
              View on original site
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
