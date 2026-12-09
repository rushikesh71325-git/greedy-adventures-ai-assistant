"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ALL_REELS, type ReelItem } from "@/lib/packages";
import { Rail } from "./Rail";

function ReelCard({ reel }: { reel: ReelItem }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;

    if (!video.getAttribute("src")) {
      video.src = reel.video;
    }

    if (video.paused) {
      void video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }

  return (
    <figure
      className={isPlaying ? "reel-card" : "reel-card paused"}
      onClick={togglePlay}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          togglePlay();
        }
      }}
      role="button"
      tabIndex={0}
      aria-pressed={isPlaying}
      aria-label={`${reel.title} in ${reel.countryName}: ${reel.caption}`}
    >
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        poster={reel.poster}
        aria-label={`${reel.title} in ${reel.countryName}: ${reel.caption}`}
      />
      <span className="reel-loc">
        <Image
          src={`/flags/1x1/${reel.countryCode}.svg`}
          alt=""
          width={20}
          height={20}
        />
        {reel.countryName}
      </span>
      <figcaption>
        <strong>{reel.title}</strong>
        <span>{reel.caption}</span>
      </figcaption>
    </figure>
  );
}

export function MemoriesSection() {
  return (
    <section className="wrap block" id="memories">
      <Rail
        head={
          <div>
            <p className="label">Memories</p>
            <h2 className="h2">From the plane door</h2>
          </div>
        }
        headClassName="block-head"
        rowClassName="reels"
        label="Reels from jumpers"
      >
        {ALL_REELS.map((reel) => (
          <ReelCard key={reel.id} reel={reel} />
        ))}
      </Rail>
    </section>
  );
}
