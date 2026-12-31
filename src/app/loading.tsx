import { LogoLoader } from "@/components/shared/LogoLoader";

export default function RootLoading() {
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
