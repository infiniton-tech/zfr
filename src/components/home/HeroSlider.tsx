"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { HeroSection } from "./HeroSection";
import { HERO_IMAGE_WIDTH } from "./hero-image";
import { sizedImage } from "@/lib/images";
import { normalizeHref } from "@/lib/utils";

interface Hero {
  title: string;
  subtitle?: string;
  image?: string;
  leftImage?: string;
  rightImage?: string;
  ctaText?: string;
  ctaLink?: string;
}

interface HeroSliderProps {
  heroes: Hero[];
  /** compact: mobile banner style; otherwise full-screen HeroSection slides */
  compact?: boolean;
  intervalMs?: number;
}

export function HeroSlider({ heroes, compact = false, intervalMs = 5000 }: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const count = heroes.length;

  // Slides sit side by side in a scroll-snap track, so a finger swipe is
  // the browser's own scrolling; buttons and autoplay scroll it smoothly.
  const goTo = useCallback(
    (i: number) => {
      const el = trackRef.current;
      if (!el || count === 0) return;
      const n = ((i % count) + count) % count;
      el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
    },
    [count]
  );

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) setIndex(i);
  };

  useEffect(() => {
    if (count <= 1 || held || userPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => goTo(index + 1), intervalMs);
    return () => clearTimeout(timer);
  }, [count, held, userPaused, index, intervalMs, goTo]);

  // Mouse drag (touch uses native scrolling)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !trackRef.current) return;
    drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: false };
    suppressClick.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const el = trackRef.current;
    const d = drag.current;
    if (!el || !d) return;
    const delta = e.clientX - d.x;
    if (!d.moved && Math.abs(delta) < 6) return;
    if (!d.moved) {
      d.moved = true;
      suppressClick.current = true;
      el.style.scrollSnapType = "none";
    }
    el.scrollLeft = d.left - delta;
  };

  const endDrag = () => {
    const el = trackRef.current;
    const d = drag.current;
    drag.current = null;
    if (!el || !d || !d.moved) return;
    const moved = el.scrollLeft - d.left;
    const start = Math.round(d.left / el.clientWidth);
    const target = Math.abs(moved) > el.clientWidth * 0.15 ? start + (moved > 0 ? 1 : -1) : start;
    const n = Math.max(0, Math.min(count - 1, target));
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
    setTimeout(() => {
      el.style.scrollSnapType = "";
    }, 500);
  };

  const handleClickCapture = (e: React.MouseEvent) => {
    if (suppressClick.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClick.current = false;
    }
  };

  // No hero configured in the admin yet — show the brand panel
  if (count === 0) {
    return (
      <div className={compact ? "px-4 pt-4" : "px-6 md:px-12 pt-6"}>
        <div className="relative overflow-hidden rounded-2xl bg-green-deep px-6 py-12 md:py-20 text-center">
          <div
            aria-hidden
            className="absolute -right-10 -top-12 md:right-[12%] md:-top-16 w-44 h-44 md:w-72 md:h-72 rounded-full bg-brand/80"
          />
          <div className="relative">
            <h2 className="font-serif text-3xl md:text-5xl text-ivory">From Bengal for the world</h2>
            <p className="mt-3 text-sm md:text-base text-sage">Premium menswear, made in Bangladesh</p>
            <Link
              href="/man"
              className="mt-6 inline-block bg-brand hover:bg-brand-hover text-ivory text-lg px-7 py-3 rounded-xl transition-colors"
            >
              Shop now
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={compact ? "px-4 pt-4" : "px-6 md:px-12 pt-6"}>
    <div
      className={`relative w-full overflow-hidden rounded-2xl bg-green-deep ${compact ? "aspect-[4/5] sm:aspect-[3/4] min-h-[400px] max-h-[560px]" : "h-[calc(100vh-140px)] min-h-[420px]"}`}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => {
        setHeld(false);
        endDrag();
      }}
      onTouchStart={() => setHeld(true)}
      onTouchEnd={() => setHeld(false)}
      onTouchCancel={() => setHeld(false)}
    >
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onClickCapture={handleClickCapture}
        onDragStart={(e) => e.preventDefault()}
        className={`flex h-full w-full overflow-x-auto overscroll-x-contain snap-x snap-mandatory scrollbar-none select-none ${count > 1 ? "cursor-grab active:cursor-grabbing" : ""}`}
      >
      {heroes.map((hero, i) => {
        return (
          <div
            key={i}
            className="relative h-full w-full shrink-0 snap-center snap-always"
          >
            {compact ? (
              <Link href={normalizeHref(hero.ctaLink)} className="block relative w-full h-full">
                <img
                  src={sizedImage(hero.leftImage || hero.image || "", HERO_IMAGE_WIDTH) || undefined}
                  alt={hero.title}
                  loading={i === 0 ? "eager" : "lazy"}
                  draggable={false}
                  className="object-cover w-full h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20 pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 pb-10 flex flex-col items-center text-ivory text-center px-6">
                  <h2 className="text-2xl drop-shadow-md text-ivory mb-1">
                    {hero.title}
                  </h2>
                  {hero.subtitle && (
                    <p className="text-sm text-white/90 mb-4 line-clamp-2 max-w-xs">
                      {hero.subtitle}
                    </p>
                  )}
                  {hero.ctaText && (
                    <span className="inline-block bg-brand text-ivory text-base px-6 py-2.5 rounded-xl shadow-lg transition-all active:scale-95">
                      {hero.ctaText}
                    </span>
                  )}
                </div>
              </Link>
            ) : (
              <HeroSection
                title={hero.title}
                subtitle={hero.subtitle}
                image={hero.image}
                leftImage={hero.leftImage}
                rightImage={hero.rightImage}
                ctaText={hero.ctaText || ""}
                ctaLink={hero.ctaLink || "/"}
                priority={false}
              />
            )}
          </div>
        );
      })}
      </div>

      {count > 1 && (
        <>
          {/* Arrows (desktop slider only) */}
          {!compact && (
            <>
              <button
                onClick={() => goTo(index - 1)}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-ivory/20 hover:bg-ivory/40 backdrop-blur-sm flex items-center justify-center text-ivory transition-colors"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => goTo(index + 1)}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-ivory/20 hover:bg-ivory/40 backdrop-blur-sm flex items-center justify-center text-ivory transition-colors"
                aria-label="Next slide"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Dots */}
          <div className={`absolute inset-x-0 z-20 flex items-center justify-center gap-2 ${compact ? "bottom-3" : "bottom-6"}`}>
            <button
              onClick={() => setUserPaused((p) => !p)}
              className="mr-1 flex h-6 w-6 items-center justify-center rounded-full text-ivory hover:bg-ivory/20 transition-colors"
              aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
            >
              {userPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            {heroes.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`rounded-full transition-all duration-300 ${
                  i === index ? "w-6 h-1.5 bg-ivory" : "w-1.5 h-1.5 bg-ivory/50 hover:bg-ivory/80"
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
    </div>
  );
}
