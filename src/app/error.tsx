
"use client";

import { useEffect } from "react";
import {
  AlertTriangle,
  RefreshCw,
  Home,
  Heart,
} from "lucide-react";
import Link from "next/link";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps) {
  useEffect(() => {
    console.error("BloodLink Application Error:", error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#100609] px-4 py-16 text-white">
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-red-700/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />

      <div className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center shadow-2xl backdrop-blur-2xl sm:p-12">
        {/* Error Icon */}
        <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl4ed-400/20 bg-red-500/10">
          <AlertTriangle className="h-10 w-10 text-red-400" />
        </div>

        {/* Brand */}
        <div className="mb-3 flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.3em] text-red-400">
          <Heart size={15} />
          BloodLink
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-bold sm:text-3xl">
          Something Went Wrong!
        </h1>

        <p className="mt-4 text-sm leading-7 text-white/50">
          An unexpected error occurred while loading this page.
          Please try again. We apologize for the inconvenience.
        </p>

        {/* Error Reference */}
        {error.digest && (
          <p className="mt-4 text-xs text-white/30">
            Error Reference: {error.digest}
          </p>
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-red-700"
          >
            <RefreshCw size={17} />
            Try Again
          </button>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
          >
            <Home size={17} />
            Back Home
          </Link>
        </div>
      </div>
    </main>
  );
}
