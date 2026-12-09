import Image from "next/image";
import { Navbar } from "./Navbar";

export function HeroSection() {
  return (
    <section className="hero">
      <Image
        src="/images/hero/hero.jpg"
        alt="A camera flyer and a tandem pair in freefall high above the horizon"
        width={2800}
        height={1867}
        sizes="100vw"
        className="hero-bg"
        preload
      />
      <div className="hero-shade" />

      <Navbar />

      <div className="hero-content">
        <h1>Find your kind of adventure</h1>
        <p className="hero-sub">Skydive around the world</p>
        <div className="hero-btns">
          <a href="#destinations" className="btn btn-white">
            <span className="roll" data-label="Destinations">
              <span className="roll-text">Destinations</span>
            </span>
          </a>
          <a href="#learn" className="btn btn-dark">
            <span className="roll" data-label="Learn">
              <span className="roll-text">Learn</span>
            </span>
          </a>
        </div>
      </div>

      <a
        className="hero-scroll"
        href="#destinations"
        aria-label="Scroll to destinations"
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
          <path d="m6 9 6 6 6-6" />
        </svg>
      </a>
    </section>
  );
}
