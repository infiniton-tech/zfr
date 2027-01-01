import { preload } from "react-dom";
import { cn } from "@/lib/utils";

const LOGO_SRC = "/logo-zfr.png";

/**
 * ZFR wordmark — the brand's own logo artwork, used as a mask so it
 * paints in `currentColor` and adapts to any ground. Size with `h-*`
 * classes via `className`; width follows the artwork's proportions.
 */
export function Logo({ className }: { className?: string }) {
  preload(LOGO_SRC, { as: "image" });
  return (
    <span
      role="img"
      aria-label="ZFR"
      className={cn("inline-block w-auto select-none bg-current align-middle", className)}
      style={{
        aspectRatio: "1104 / 511",
        WebkitMaskImage: `url(${LOGO_SRC})`,
        maskImage: `url(${LOGO_SRC})`,
        WebkitMaskSize: "100% 100%",
        maskSize: "100% 100%",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
      }}
    />
  );
}
