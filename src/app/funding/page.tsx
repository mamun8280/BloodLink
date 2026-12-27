
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Wallet,
  ShieldCheck,
  RefreshCw,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type FundingSummary = {
  totalFunding: number;
  totalContributions: number;
  currency: string;
};

const presets = [100, 200, 500, 1000];

export default function FundingPage() {
  const { data: session, isPending } = authClient.useSession();

  const [summary, setSummary] = useState<FundingSummary>({
    totalFunding: 0,
    totalContributions: 0,
    currency: "BDT",
  });

  const [amount, setAmount] = useState("500");
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");

  const userRole = (
    session?.user as { role?: string } | undefined
  )?.role?.toLowerCase();

  const isLoggedIn = Boolean(session?.user);
  const isDonor = userRole === "donor";
  const canContribute = !isPending && (!isLoggedIn || isDonor);

  const formatMoney = (value: number) =>
    new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 0,
    }).format(value);

  const loadSummary = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/api/funding/summary`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to load funding information.");
      }

      const result = await response.json();

      setSummary({
        totalFunding: Number(result.data?.totalFunding) || 0,
        totalContributions:
          Number(result.data?.totalContributions) || 0,
        currency: result.data?.currency || "BDT",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading funding."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadSummary();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadSummary]);

  const handlePayment = async () => {
    if (!isDonor) {
      setError("Only registered donors can make contributions.");
      return;
    }

    const donationAmount = Number(amount);

    if (
      !Number.isFinite(donationAmount) ||
      !Number.isInteger(donationAmount) ||
      donationAmount < 100 ||
      donationAmount > 100000
    ) {
      setError("Please enter an amount between ৳100 and ৳100,000.");
      return;
    }

    try {
      setPaymentLoading(true);
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please login again.");
      }

      const response = await fetch(`${API_URL}/api/funding/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: donationAmount }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to start the payment."
        );
      }

      const checkoutUrl = result.data?.checkoutUrl;

      if (!checkoutUrl) {
        throw new Error("Payment checkout URL was not received.");
      }

      window.location.assign(checkoutUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Payment could not be started. Please try again."
      );
      setPaymentLoading(false);
    }
  };

  const handleRetry = () => {
    setLoading(true);
    void loadSummary();
  };

  return (
    <main className="min-h-screen bg-[#160910] px-4 pb-20 pt-32 text-white">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <section className="mb-12 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-500/10">
            <Heart size={32} className="text-rose-400" />
          </div>

          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-rose-400">
            Support BloodLink
          </p>

          <h1 className="text-3xl font-bold sm:text-5xl">
            Make a Difference Together
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-400 sm:text-base">
            Your contribution helps BloodLink maintain and improve
            its platform to connect blood donors with people in need.
            Every contribution matters.
          </p>
        </section>

        {/* Funding Statistics */}
        <section className="mb-12 grid gap-5 sm:grid-cols-2">
          <div className="rounded-3xl border border-rose-500/20 bg-linear-to-br from-rose-950/70 to-[#24101b] p-7 sm:p-9">
            <div className="mb-5 flex items-center gap-3 text-rose-300">
              <Wallet size={23} />
              <span className="font-medium">Total Successful Funding</span>
            </div>

            {loading ? (
              <div className="h-10 w-48 animate-pulse rounded-lg bg-white/10" />
            ) : (
              <h2 className="text-3xl font-bold sm:text-4xl">
                {formatMoney(summary.totalFunding)}
              </h2>
            )}

            <p className="mt-3 text-sm text-gray-400">
              Total verified contributions received by BloodLink.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/4 p-7 sm:p-9">
            <div className="mb-5 flex items-center gap-3 text-rose-300">
              <Heart size={23} />
              <span className="font-medium">Total Contributions</span>
            </div>

            {loading ? (
              <div className="h-10 w-32 animate-pulse rounded-lg bg-white/10" />
            ) : (
              <h2 className="text-3xl font-bold sm:text-4xl">
                {summary.totalContributions.toLocaleString("en-BD")}
              </h2>
            )}

            <p className="mt-3 text-sm text-gray-400">
              Number of successfully completed contributions.
            </p>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
            <p className="text-sm text-rose-300">{error}</p>

            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-rose-300"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>
        )}

        {/* Contribution Section */}
        <section className="grid gap-8 lg:grid-cols-2">

          <div className="rounded-3xl border border-white/10 bg-white/4 p-6 sm:p-9">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                <Heart size={22} />
              </div>

              <div>
                <h2 className="text-xl font-bold">Support Our Mission</h2>
                <p className="text-sm text-gray-400">
                  {isDonor
                    ? "Choose your contribution amount"
                    : "Support the BloodLink community"}
                </p>
              </div>
            </div>

            {/* Amount Selection: Public and Donor Only */}
            {canContribute && (
              <>
                <div className="mb-6 grid grid-cols-2 gap-3">
                  {presets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(String(preset))}
                      className={`rounded-xl border px-4 py-4 font-semibold transition ${
                        amount === String(preset)
                          ? "border-rose-500 bg-rose-600/20 text-rose-300"
                          : "border-white/10 bg-white/3 text-gray-300 hover:border-rose-400/50"
                      }`}
                    >
                      ৳{preset.toLocaleString("en-BD")}
                    </button>
                  ))}
                </div>

                <label
                  htmlFor="funding-amount"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Custom Amount (BDT)
                </label>

                <div className="mb-5 flex items-center rounded-xl border border-white/10 bg-black/20 px-4 focus-within:border-rose-500/60">
                  <span className="text-lg font-semibold text-rose-400">৳</span>

                  <input
                    id="funding-amount"
                    type="number"
                    min="100"
                    max="100000"
                    step="1"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="Enter amount"
                    className="w-full bg-transparent px-3 py-4 text-white outline-none placeholder:text-gray-600"
                  />
                </div>

                <p className="mb-6 text-xs text-gray-500">
                  Minimum ৳100 and maximum ৳100,000 per contribution.
                </p>
              </>
            )}

            {/* Logged Out */}
            {!isPending && !isLoggedIn && (
              <Link
                href="/login"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-4 font-semibold transition hover:bg-rose-500"
              >
                Login to Contribute
                <ArrowRight size={18} />
              </Link>
            )}

            {/* Session Loading */}
            {isPending && (
              <button
                disabled
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600/50 px-5 py-4 font-semibold"
              >
                <Loader2 size={18} className="animate-spin" />
                Checking account...
              </button>
            )}

            {/* Donor */}
            {!isPending && isLoggedIn && isDonor && (
              <button
                type="button"
                onClick={handlePayment}
                disabled={paymentLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-4 font-semibold transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paymentLoading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Heart size={18} />
                    Contribute Now
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            )}

            {/* Admin and Volunteer */}
            {!isPending && isLoggedIn && !isDonor && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-center text-sm text-amber-300">
                Only registered donors can make contributions.
              </div>
            )}

            {/* Donor History */}
            {!isPending && isDonor && (
              <Link
                href="/dashboard/funding"
                className="mt-4 block text-center text-sm font-medium text-rose-300 transition hover:text-rose-200"
              >
                View My Funding History →
              </Link>
            )}
          </div>

          {/* Information */}
          <div className="flex flex-col justify-center rounded-3xl border border-white/10 bg-linear-to-br from-[#29121f] to-[#190c14] p-6 sm:p-9">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
              <ShieldCheck size={29} />
            </div>

            <h2 className="mb-4 text-2xl font-bold">
              Secure & Transparent Contributions
            </h2>

            <p className="mb-7 leading-7 text-gray-400">
              Contributions go directly to the BloodLink Organization
              to support platform development and maintenance.
              They are not payments to individual blood recipients.
            </p>

            <div className="space-y-5">
              <div className="flex gap-4">
                <ShieldCheck
                  size={21}
                  className="shrink-0 text-emerald-400"
                />
                <div>
                  <h3 className="font-semibold">Secure Payment</h3>
                  <p className="mt-1 text-sm text-gray-400">
                    Payments are processed through Stripe Checkout.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <Wallet
                  size={21}
                  className="shrink-0 text-rose-400"
                />
                <div>
                  <h3 className="font-semibold">Verified Contributions</h3>
                  <p className="mt-1 text-sm text-gray-400">
                    Only successfully verified payments are included
                    in the total funding amount.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <Heart
                  size={21}
                  className="shrink-0 text-rose-400"
                />
                <div>
                  <h3 className="font-semibold">Make an Impact</h3>
                  <p className="mt-1 text-sm text-gray-400">
                    Your support helps us improve the BloodLink platform.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-8 border-t border-white/10 pt-5 text-xs leading-6 text-gray-500">
              BloodLink is a platform connecting blood donors and
              recipients. It is not a blood bank or blood collection center.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
