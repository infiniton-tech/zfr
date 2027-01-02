"use client";

import { useState, useEffect } from "react";
import { LogoLoader } from "@/components/shared/LogoLoader";

const SEEN_KEY = "zfr-welcome-seen";
// Matches the zfr-intro timings in globals.css (fill, then lift)
const INTRO_MS = 700;

/**
 * Brief logo intro. CSS alone plays and lifts it, so it never waits for
 * JavaScript; React only removes it afterwards, or at once on repeat visits.
 */
export function WelcomeSplash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      seen = false;
    }
    const timer = setTimeout(() => setVisible(false), seen ? 0 : INTRO_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden
      className="zfr-intro fixed inset-0 z-[9999] bg-brand-fabric text-ivory flex flex-col items-center justify-center px-6 select-none"
    >
      <LogoLoader className="h-20 sm:h-24 md:h-28" />

      <p className="absolute bottom-10 inset-x-0 text-center text-[10px] sm:text-xs tracking-[0.4em] uppercase text-sage">
        From Bengal, for the world
      </p>

      {/* Red accent that sweeps past as the curtain lifts */}
      <div className="absolute inset-x-0 bottom-0 h-1 bg-brand" />
    </div>
  );
}
