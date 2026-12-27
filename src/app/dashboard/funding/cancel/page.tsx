
"use client";

import Link from "next/link";
import {
  XCircle,
  Heart,
  ArrowLeft,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

export default function FundingCancelPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#160910] px-4 py-12 text-white">
      {/* Background effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-red-500/20 blur-[120px]" />

      <div className="relative w-full max-w-xl">
        <div className="rounded-3xl border border-white/10 bg-white/6 p-7 text-center shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-10">
          {/* Brand */}
          <div className="mb-8 flex items-center justify-center gap-2">
            <Heart className="h-7 w-7 fill-rose-500 text-rose-500" />
            <span className="text-2xl font-bold tracking-tight">
              Blood<span className="text-rose-400">Link</span>
            </span>
          </div>

          {/* Cancel icon */}
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-rose-400/20 bg-rose-500/10">
            <XCircle className="h-11 w-11 text-rose-400" />
          </div>

          {/* Heading */}
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-rose-400">
            Payment Cancelled
          </p>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Your Donation Was Not Completed
          </h1>

          <p className="mt-4 text-sm leading-7 text-white/60">
            You cancelled the payment process before completing your
            donation to BloodLink. No successful donation has been recorded
            for this transaction.
          </p>

          {/* Information */}
          <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-5 text-left">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />

              <div>
                <h2 className="text-sm font-semibold text-white/90">
                  Your Support Matters
                </h2>

                <p className="mt-2 text-sm leading-6 text-white/50">
                  Your contribution helps BloodLink maintain and improve
                  its platform and connect blood donors with people in need.
                  You can support us whenever you are ready.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <Link
            href="/dashboard/funding"
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 font-semibold text-white transition hover:bg-rose-500"
          >
            <RefreshCw className="h-5 w-5" />
            Try Donation Again
          </Link>

          <Link
            href="/dashboard"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Dashboard
          </Link>
        </div>

        <p className="mt-6 text-center text-xs text-white/35">
          BloodLink — Every Drop of Blood Can Save a Life.
        </p>
      </div>
    </main>
  );
}
