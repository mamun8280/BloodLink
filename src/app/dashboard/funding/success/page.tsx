
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
  RefreshCw,
  Heart,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function FundingSuccessPage() {
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [sessionId, setSessionId] = useState("");
  const [message, setMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const verifyPayment = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const currentSessionId = params.get("session_id");

        if (!currentSessionId) {
          throw new Error("Payment session ID was not found.");
        }

        if (isMounted) {
          setSessionId(currentSessionId);
        }

        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Please log in to verify your payment.");
        }

        const response = await fetch(
          `${API_URL}/api/funding/receipt/${encodeURIComponent(
            currentSessionId
          )}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
          throw new Error(
            result.message || "Payment verification is not complete yet."
          );
        }

        if (isMounted) {
          setStatus("success");
          setMessage("Your donation to BloodLink has been successfully verified.");
        }
      } catch (error) {
        if (isMounted) {
          setStatus("error");
          setMessage(
            error instanceof Error
              ? error.message
              : "Unable to verify your payment."
          );
        }
      }
    };

    void verifyPayment();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#160910] px-4 py-12 text-white">
      {/* Background effects */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-red-500/20 blur-[120px]" />

      <div className="relative w-full max-w-xl">
        <div className="rounded-3xl border border-white/10 bg-white/6 p-7 text-center shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-10">
          <div className="mb-7 flex items-center justify-center gap-2">
            <Heart className="h-7 w-7 fill-rose-500 text-rose-500" />
            <span className="text-2xl font-bold tracking-tight">
              Blood<span className="text-rose-400">Link</span>
            </span>
          </div>

          {status === "loading" && (
            <>
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-rose-400/20 bg-rose-500/10">
                <LoaderCircle className="h-10 w-10 animate-spin text-rose-400" />
              </div>

              <h1 className="text-2xl font-bold sm:text-3xl">
                Verifying Your Payment
              </h1>

              <p className="mt-3 text-sm leading-7 text-white/60">
                Please wait while we securely verify your donation to
                BloodLink. Do not close this page.
              </p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-500/10">
                <CheckCircle2 className="h-11 w-11 text-emerald-400" />
              </div>

              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-400">
                Payment Verified
              </p>

              <h1 className="text-2xl font-bold sm:text-3xl">
                Thank You for Supporting BloodLink!
              </h1>

              <p className="mt-4 text-sm leading-7 text-white/60">
                {message} Your generous donation directly supports
                BloodLink&apos;s platform, development, and operations.
                Thank you for helping us continue our mission of connecting
                blood donors with people in need.
              </p>

              <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-4 text-left">
                <p className="text-xs text-white/40">
                  Transaction Session ID
                </p>
                <p className="mt-2 break-all text-sm font-medium text-white/80">
                  {sessionId}
                </p>
              </div>

              <Link
                href={`/dashboard/funding/receipt?session_id=${encodeURIComponent(
                  sessionId
                )}`}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 font-semibold text-white transition hover:bg-rose-500"
              >
                View Payment Receipt
                <ArrowRight className="h-5 w-5" />
              </Link>

              <Link
                href="/dashboard/funding"
                className="mt-4 inline-block text-sm text-white/60 transition hover:text-white"
              >
                Back to Funding
              </Link>
            </>
          )}

          {status === "error" && (
            <>
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-amber-400/20 bg-amber-500/10">
                <AlertCircle className="h-11 w-11 text-amber-400" />
              </div>

              <h1 className="text-2xl font-bold sm:text-3xl">
                Payment Verification Pending
              </h1>

              <p className="mt-4 text-sm leading-7 text-white/60">
                {message}
              </p>

              <p className="mt-3 text-xs leading-6 text-white/40">
                If you have completed the payment, please try verification
                again. Your donation will only be marked successful after
                server-side verification.
              </p>

              <button
                onClick={() => {
                  setStatus("loading");
                  setMessage("");
                  setRetryCount((count) => count + 1);
                }}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 font-semibold text-white transition hover:bg-rose-500"
              >
                <RefreshCw className="h-5 w-5" />
                Try Again
              </button>

              <Link
                href="/dashboard/funding"
                className="mt-4 inline-block text-sm text-white/60 transition hover:text-white"
              >
                Back to Funding
              </Link>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-white/35">
          BloodLink — Every Drop of Blood Can Save a Life.
        </p>
      </div>
    </main>
  );
}
