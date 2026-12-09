"use client";

import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

interface RailProps {
  head: ReactNode;
  headClassName: string;
  rowClassName: string;
  label: string;
  children: ReactNode;
}

export function Rail({
  head,
  headClassName,
  rowClassName,
  label,
  children,
}: RailProps) {
  const railRef = useRef<HTMLElement>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncControls = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const overflow = el.scrollWidth > el.clientWidth + 2;
    setHasOverflow(overflow);
    setCanPrev(el.scrollLeft > 2);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    syncControls();
    window.addEventListener("resize", syncControls);
    return () => window.removeEventListener("resize", syncControls);
  }, [syncControls]);

  function scrollByDirection(direction: -1 | 1) {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(el.clientWidth * 0.8, 200),
      behavior: "smooth",
    });
  }

  return (
    <>
      <div className={headClassName}>
        {head}
        <div className="reel-nav" hidden={!hasOverflow}>
          <button
            type="button"
            className="round-btn"
            aria-label={`Previous: ${label}`}
            disabled={!canPrev}
            onClick={() => scrollByDirection(-1)}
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
              <path d="m15 6-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            className="round-btn"
            aria-label={`More: ${label}`}
            disabled={!canNext}
            onClick={() => scrollByDirection(1)}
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
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>

      <section
        className={rowClassName}
        aria-label={label}
        tabIndex={0}
        ref={railRef}
        onScroll={syncControls}
      >
        {children}
      </section>
    </>
  );
}
