
"use client";

import { useEffect, useState } from "react";
import {
  Wallet,
  Heart,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Summary = {
  totalFunding: number;
  totalContributions: number;
};

type SummaryResponse = {
  success?: boolean;
  message?: string;
  data?: {
    totalFunding?: number;
    totalContributions?: number;
  };
};

const isRecord = (
  value: unknown
): value is Record<string, unknown> => {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
};

const getApiMessage = (
  result: unknown,
  fallback: string
): string => {
  if (isRecord(result) && typeof result.message === "string") {
    return result.message;
  }

  return fallback;
};

const fetchFundingSummary = async (): Promise<Summary> => {
  const response = await fetch(`${API_URL}/api/funding/summary`, {
    cache: "no-store",
  });

  const result: unknown = await response.json();

  if (!response.ok) {
    throw new Error(
      getApiMessage(result, "Unable to load funding summary.")
    );
  }

  if (!isRecord(result) || result.success === false) {
    throw new Error(
      getApiMessage(result, "Invalid funding summary response.")
    );
  }

  const summaryResponse = result as SummaryResponse;
  const data = summaryResponse.data;

  if (!data || !isRecord(data)) {
    throw new Error("Funding summary data is unavailable.");
  }

  return {
    totalFunding:
      typeof data.totalFunding === "number"
        ? data.totalFunding
        : 0,

    totalContributions:
      typeof data.totalContributions === "number"
        ? data.totalContributions
        : 0,
  };
};

export default function VolunteerFundingPage() {
  const [summary, setSummary] = useState<Summary>({
    totalFunding: 0,
    totalContributions: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Initial API request
  useEffect(() => {
    let isMounted = true;

    fetchFundingSummary()
      .then((data) => {
        if (isMounted) {
          setSummary(data);
          setHasError(false);
        }
      })
      .catch((error: unknown) => {
        console.error("Volunteer funding summary error:", error);

        if (isMounted) {
          setHasError(true);

          toast.error(
            error instanceof Error
              ? error.message
              : "Unable to load funding summary."
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const formatAmount = (amount: number) =>
    new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      maximumFractionDigits: 0,
    }).format(amount);

  // Refresh funding summary
  const handleRefresh = async () => {
    setIsRefreshing(true);

    try {
      const data = await fetchFundingSummary();

      setSummary(data);
      setHasError(false);

      toast.success("Funding summary updated.");
    } catch (error) {
      console.error("Funding refresh error:", error);

      setHasError(true);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to refresh funding summary."
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#160910] px-4 py-10 text-white sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_15%_20%,rgba(225,29,72,0.35),transparent_40%),radial-gradient(ellipse_at_85%_75%,rgba(190,18,60,0.3),transparent_40%),linear-gradient(135deg,#160910,#3b1020_50%,#190b13)]" />

      <div className="absolute -left-32 top-10 -z-10 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />

      <div className="absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-red-500/20 blur-[120px]" />

      <div className="mx-auto max-w-5xl">
        {/* Heading */}
        <section className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.07] px-5 py-3 backdrop-blur-xl">
              <Heart size={18} className="text-red-400" />

              <span className="text-sm font-medium text-white/80">
                BloodLink Contributions
              </span>
            </div>

            <h1 className="text-3xl font-black sm:text-4xl">
              Total <span className="text-red-400">Funding</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-white/50">
              View the total successful contributions received by BloodLink.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isRefreshing ? "animate-spin" : ""}
            />

            Refresh
          </button>
        </section>

        {/* Summary Cards */}
        <section className="grid gap-5 sm:grid-cols-2">
          {/* Total Funding */}
          <div className="rounded-3xl border border-white/10 bg-white/6 p-7 backdrop-blur-xl sm:p-9">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/20 text-red-400">
              <Wallet size={27} />
            </div>

            <p className="text-sm text-white/50">
              Total Successful Funding
            </p>

            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              {isLoading
                ? "Loading..."
                : hasError
                  ? "Unavailable"
                  : formatAmount(summary.totalFunding)}
            </h2>

            <p className="mt-4 text-xs text-white/35">
              Only verified successful Stripe payments are included.
            </p>
          </div>

          {/* Successful Contributions */}
          <div className="rounded-3xl border border-white/10 bg-white/6 p-7 backdrop-blur-xl sm:p-9">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 size={27} />
            </div>

            <p className="text-sm text-white/50">
              Successful Contributions
            </p>

            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              {isLoading
                ? "—"
                : hasError
                  ? "Unavailable"
                  : summary.totalContributions.toLocaleString("en-BD")}
            </h2>

            <p className="mt-4 text-xs text-white/35">
              Total number of verified contributions.
            </p>
          </div>
        </section>

        {/* Error Message */}
        {hasError && !isLoading && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300">
            Unable to retrieve funding information. Please try refreshing.
          </div>
        )}
      </div>
    </main>
  );
}
