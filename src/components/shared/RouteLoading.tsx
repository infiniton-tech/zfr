import { LogoLoader } from "@/components/shared/LogoLoader";

/**
 * Full-screen wait for sections that read the request (shop, admin). Not an
 * app-level loading.tsx: that would also cover the prerendered home page and
 * play ahead of its own intro.
 */
export function RouteLoading() {
  return (
    <div
      className="fixed inset-0 z-[9999] flex select-none flex-col items-center justify-center bg-brand-fabric px-6 text-ivory"
      role="status"
      aria-label="Loading"
    >
      <LogoLoader loop className="h-20 sm:h-24 md:h-28" />
    </div>
  );
}
