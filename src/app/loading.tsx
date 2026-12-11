import { Logo } from "@/components/shared/Logo";

export default function RootLoading() {
  return (
    <div
      className="fixed inset-0 z-[9999] flex select-none flex-col items-center justify-between bg-brand-fabric px-6 py-16 text-ivory"
      style={{ backgroundColor: "#04291a" }}
      role="status"
      aria-label="Loading ZFR"
    >
      <div className="text-[10px] font-light uppercase tracking-[0.4em] text-ivory/60 md:text-xs">
        DHAKA • EST. 2026
      </div>

      <div className="flex flex-col items-center gap-6 text-center">
        <Logo className="h-14 animate-pulse text-ivory drop-shadow-[0_15px_35px_rgba(246,241,231,0.2)] sm:h-20 md:h-24" />

        <div className="my-1 h-px w-20 bg-gradient-to-r from-transparent via-ivory/50 to-transparent" />

        <p className="text-xs font-light uppercase tracking-[0.4em] text-ivory/80 md:text-sm">
          From Bengal, For the World
        </p>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="relative h-0.5 w-40 overflow-hidden rounded-full bg-ivory/15">
          <div className="h-full w-full animate-pulse rounded-full bg-ivory" />
        </div>
        <span className="text-[9px] uppercase tracking-[0.25em] text-ivory/50">
          Welcome to ZFR
        </span>
      </div>
    </div>
  );
}
