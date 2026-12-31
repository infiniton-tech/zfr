"use client";

import { useState, useEffect } from "react";
import { LogoLoader } from "@/components/shared/LogoLoader";

interface WelcomeSplashProps {
  preloadImages?: string[];
}

const SEEN_KEY = "zfr-welcome-seen";
// Long enough for the logo to fill and be seen, short enough not to hold anyone up
const FILL_MS = 1400;
const EXIT_MS = 600;

export function WelcomeSplash({ preloadImages }: WelcomeSplashProps) {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    // Preload key images in the background while the intro plays
    preloadImages?.forEach((src) => {
      if (!src) return;
      const img = new globalThis.Image();
      img.src = src;
    });

    window.scrollTo(0, 0);

    // Only play once per browser session — repeat visits go straight in
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      seen = false;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) {
      setVisible(false);
      return;
    }

    const leaveTimer = setTimeout(() => setLeaving(true), FILL_MS + 200);
    const doneTimer = setTimeout(() => setVisible(false), FILL_MS + 200 + EXIT_MS);
    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(doneTimer);
    };
  }, [preloadImages]);

  if (!visible) return null;

  return (
    <div
      aria-hidden
      className={`zfr-intro fixed inset-0 z-[9999] bg-brand-fabric text-ivory flex flex-col items-center justify-center px-6 select-none ${
        leaving ? "zfr-intro-leave" : ""
      }`}
    >
      <LogoLoader className="h-20 sm:h-24 md:h-28" />

      <p className="zfr-intro-meta absolute bottom-10 inset-x-0 text-center text-[10px] sm:text-xs tracking-[0.4em] uppercase text-sage">
        From Bengal, for the world
      </p>

      {/* Red accent that sweeps past as the curtain lifts */}
      <div className="absolute inset-x-0 bottom-0 h-1 bg-brand" />
    </div>
  );
}
