"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HeroSection } from "./HeroSection";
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
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = heroes.length;

  const goTo = useCallback(
    (i: number) => setIndex(((i % count) + count) % count),
    [count]
  );

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [count, paused, intervalMs]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const delta = e.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(delta) > 50) goTo(index + (delta < 0 ? 1 : -1));
      touchStartX.current = null;
    }
    setPaused(false);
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
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {heroes.map((hero, i) => {
        const active = i === index;
        return (
          <div
            key={i}
            className={`absolute inset-0 transition-all duration-1000 ease-in-out transform ${
              active
                ? "opacity-100 z-10 scale-100 pointer-events-auto"
                : "opacity-0 z-0 scale-103 pointer-events-none"
            }`}
            aria-hidden={!active}
          >
            {compact ? (
              <Link href={normalizeHref(hero.ctaLink)} className="block relative w-full h-full">
                <img
                  src={hero.leftImage || hero.image}
                  alt={hero.title}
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
              />
            )}
          </div>
        );
      })}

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
