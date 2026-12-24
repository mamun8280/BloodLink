
import { Heart, Droplets } from "lucide-react";

export default function Loading() {
  return (
    <main className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-[#100609] px-4 text-white">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600/10 blur-[100px]" />

      <div className="relative flex flex-col items-center text-center">
        <div className="relative mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-red-400/20 bg-red-500/10">
          <Heart className="h-9 w-9 animate-pulse fill-red-500 text-red-500" />

          <span className="absolute inset-0 animate-ping rounded-3xl border border-red-500/30" />
        </div>

        <h2 className="text-xl font-bold">BloodLink</h2>

        <p className="mt-2 text-sm text-white/50">
          Connecting people. Saving lives.
        </p>

        <div className="mt-8 h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-linear-to-r from-red-700 to-red-400" />
        </div>

        <p className="mt-4 flex items-center gap-2 text-xs text-white/40">
          <Droplets size={14} className="text-red-500" />
          Please wait while we load your page...
        </p>
      </div>
    </main>
  );
}
