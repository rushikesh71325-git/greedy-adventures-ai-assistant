"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Rail } from "./Rail";

interface ReelItem {
  video: string;
  poster: string;
  title: string;
  caption: string;
  countryCode: string;
  countryName: string;
}

const REELS: ReelItem[] = [
  {
    video: "/media/reels/thailand_tandem2.mp4",
    poster: "/media/reels/thailand_tandem2.jpg",
    title: "Tandem jump",
    caption: "Out the door at 13,000 ft and straight into the clouds.",
    countryCode: "th",
    countryName: "Thailand",
  },
  {
    video: "/media/reels/india_tandem2.mp4",
    poster: "/media/reels/india_tandem2.jpg",
    title: "Tandem jump",
    caption: "Nervous on the ground, high-fives after.",
    countryCode: "in",
    countryName: "India",
  },
  {
    video: "/media/reels/thailand_student_1.mp4",
    poster: "/media/reels/thailand_student_1.jpg",
    title: "A License course",
    caption: "First freefall, an instructor holding on.",
    countryCode: "th",
    countryName: "Thailand",
  },
  {
    video: "/media/reels/russia_windtunnel.mp4",
    poster: "/media/reels/russia_windtunnel.jpg",
    title: "Wind tunnel",
    caption: "Head-down flying indoors, no plane needed.",
    countryCode: "ru",
    countryName: "Russia",
  },
  {
    video: "/media/reels/thailand3.mp4",
    poster: "/media/reels/thailand3.jpg",
    title: "Tandem jump",
    caption: "Pulling faces in the plane, all smiles under canopy.",
    countryCode: "th",
    countryName: "Thailand",
  },
  {
    video: "/media/reels/india_tandem.mp4",
    poster: "/media/reels/india_tandem.jpg",
    title: "Tandem jump",
    caption: "A first jump with friends and a soft landing.",
    countryCode: "in",
    countryName: "India",
  },
  {
    video: "/media/reels/russia_tandem.mp4",
    poster: "/media/reels/russia_tandem.jpg",
    title: "Student course",
    caption: "Under canopy, then a first landing on the field.",
    countryCode: "ru",
    countryName: "Russia",
  },
  {
    video: "/media/reels/thailand_student_2.mp4",
    poster: "/media/reels/thailand_student_2.jpg",
    title: "A License course",
    caption: "Flying solo above the Thai coast.",
    countryCode: "th",
    countryName: "Thailand",
  },
  {
    video: "/media/reels/russia_student2.mp4",
    poster: "/media/reels/russia_student2.jpg",
    title: "Student course",
    caption: "Ground drills first, then the wind tunnel.",
    countryCode: "ru",
    countryName: "Russia",
  },
  {
    video: "/media/reels/thailand_tandem.mp4",
    poster: "/media/reels/thailand_tandem.jpg",
    title: "Tandem jump",
    caption: "Thumbs up at the door, then a minute of freefall.",
    countryCode: "th",
    countryName: "Thailand",
  },
  {
    video: "/media/reels/russia_student.mp4",
    poster: "/media/reels/russia_student.jpg",
    title: "Student course",
    caption: "Just landed and still laughing.",
    countryCode: "ru",
    countryName: "Russia",
  },
];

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
        {REELS.map((reel) => (
          <ReelCard key={reel.video} reel={reel} />
        ))}
      </Rail>
    </section>
  );
}
