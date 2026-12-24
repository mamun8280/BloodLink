
import Link from "next/link";
import {
  Heart,
  Search,
  Home,
  Droplets,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#100609] px-4 py-16 text-white">
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-red-700/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />

      <div className="relative w-full max-w-xl text-center">
        <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl border border-red-400/20 bg-red-500/10 shadow-[0_0_50px_rgba(220,38,38,0.15)]">
          <Heart className="h-10 w-10 fill-red-500 text-red-500" />
        </div>

        <p className="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-red-400">
          BloodLink
        </p>

        <h1 className="text-8xl font-black tracking-tighter text-white sm:text-9xl">
          404
        </h1>

        <h2 className="mt-5 text-2xl font-bold sm:text-3xl">
          Oops! Page Not Found
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/50 sm:text-base">
          The page you are looking for might have been removed,
          had its name changed, or is temporarily unavailable.
        </p>

        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-red-700"
          >
            <Home size={18} />
            Back to Home
          </Link>

          <Link
            href="/search-donors"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
          >
            <Search size={18} />
            Find Donors
          </Link>
        </div>

        <div className="mt-14 flex items-center justify-center gap-2 text-xs text-white/30">
          <Droplets size={14} className="text-red-500" />
          <span>Every drop counts. Every life matters.</span>
        </div>
      </div>
    </main>
  );
}
