import { cn } from "@/lib/utils";
import { Logo } from "@/components/shared/Logo";

/**
 * The ZFR wordmark as a loading sign: a faint ghost of the logo that
 * fills with ivory from left to right and ends on a soft glow.
 * `loop` repeats the fill for open-ended waits (route loading).
 */
export function LogoLoader({ className, loop = false }: { className?: string; loop?: boolean }) {
  return (
    <div className={cn("zfr-logo-loader relative inline-block", loop && "zfr-logo-loader-loop")}>
      <Logo className={cn("block text-ivory/15", className)} />
      <div className="zfr-logo-fill absolute inset-0">
        <Logo className={cn("block text-ivory", className)} />
      </div>
    </div>
  );
}
