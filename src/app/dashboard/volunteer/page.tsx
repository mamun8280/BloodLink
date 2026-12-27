
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  ClipboardList,
  Wallet,
  HeartPulse,
  ArrowRight,
  RefreshCw,
  Loader2,
  ShieldCheck,
  AlertCircle,
  UserRound,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type DashboardStats = {
  totalDonors: number;
  totalDonationRequests: number;
  totalFunding: number;
};

export default function VolunteerDashboard() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [stats, setStats] = useState<DashboardStats>({
    totalDonors: 0,
    totalDonationRequests: 0,
    totalFunding: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async (showLoader = false) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error(
          "Authentication token not found. Please login again."
        );
      }

      const [dashboardResponse, fundingResponse] = await Promise.all([
        fetch(`${API_URL}/api/volunteer/dashboard/stats`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }),

        fetch(`${API_URL}/api/funding/summary`, {
          method: "GET",
          cache: "no-store",
        }),
      ]);

      const [dashboardResult, fundingResult] = await Promise.all([
        dashboardResponse.json(),
        fundingResponse.json(),
      ]);

      if (!dashboardResponse.ok || !dashboardResult.success) {
        throw new Error(
          dashboardResult.message ||
            "Failed to load volunteer dashboard statistics."
        );
      }

      if (!fundingResponse.ok || !fundingResult.success) {
        throw new Error(
          fundingResult.message || "Failed to load total funding."
        );
      }

      setStats({
        totalDonors: Number(
          dashboardResult.data?.totalDonors ?? 0
        ),
        totalDonationRequests: Number(
          dashboardResult.data?.totalDonationRequests ?? 0
        ),
        totalFunding: Number(
          fundingResult.data?.totalFunding ?? 0
        ),
      });

      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        void fetchStats();
      }
    });

    return () => {
      active = false;
    };
  }, [fetchStats]);

  const handleRefresh = () => {
    void fetchStats(true);
  };

  const volunteerName = session?.user?.name || "Volunteer";

  const glassCard =
    "rounded-2xl border border-white/10 bg-white/[0.04] shadow-xl shadow-black/10 backdrop-blur-xl";

  const donationRequestsPath =
    "/dashboard/volunteer/all-blood-donation-request";

  const statCards = [
    {
      title: "Total Donors",
      value: stats.totalDonors,
      description: "Registered donor accounts",
      icon: Users,
      iconBg: "bg-rose-500/15",
      iconColor: "text-rose-400",
      clickable: false,
    },
    {
      title: "Donation Requests",
      value: stats.totalDonationRequests,
      description: "Total blood donation requests",
      icon: ClipboardList,
      iconBg: "bg-red-500/15",
      iconColor: "text-red-400",
      clickable: true,
    },
    {
      title: "Total Funding",
      value: stats.totalFunding,
      description: "Total successful contributions to BloodLink",
      icon: Wallet,
      iconBg: "bg-amber-500/15",
      iconColor: "text-amber-400",
      clickable: false,
    },
  ];

  return (
    <div className="min-h-screen space-y-8 bg-[#100910] p-4 text-white sm:p-6 lg:p-8">
      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-3xl border border-rose-500/20 bg-linear-to-br from-[#3b101f] via-[#28101d] to-[#160c18] p-6 shadow-2xl shadow-red-950/20 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-500/15 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-red-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-rose-300/20 bg-rose-400/10 px-4 py-2 text-sm font-medium text-rose-200 backdrop-blur-md">
              <ShieldCheck size={16} />
              Volunteer Dashboard
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Welcome back, {volunteerName}!
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-rose-100/70 sm:text-base">
              Help manage blood donation activities, monitor
              donation requests, and support people who need
              life-saving blood.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={donationRequestsPath}
                className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-rose-600 to-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-950/30 transition hover:-translate-y-0.5 hover:from-rose-500 hover:to-red-500"
              >
                All Donation Requests
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/dashboard/profile"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/6 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-rose-400/30 hover:bg-white/10"
              >
                My Profile
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          <div className="hidden shrink-0 items-center justify-center md:flex">
            <div className="flex h-36 w-36 items-center justify-center rounded-full border border-rose-300/20 bg-rose-400/8 shadow-2xl shadow-rose-950/30 backdrop-blur-xl lg:h-44 lg:w-44">
              <HeartPulse
                className="h-20 w-20 text-rose-300 lg:h-24 lg:w-24"
                strokeWidth={1.5}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Statistics */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              Dashboard Overview
            </h2>

            <p className="mt-1 text-sm text-rose-100/50">
              A quick overview of BloodLink activities.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-rose-100/80 shadow-sm transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-5 flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2 text-sm text-red-200">
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0"
              />
              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              className="text-sm font-semibold text-red-300 underline underline-offset-4"
            >
              Try Again
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                onClick={() => {
                  if (card.clickable) {
                    router.push(donationRequestsPath);
                  }
                }}
                role={card.clickable ? "link" : undefined}
                tabIndex={card.clickable ? 0 : undefined}
                onKeyDown={(e) => {
                  if (
                    card.clickable &&
                    (e.key === "Enter" || e.key === " ")
                  ) {
                    e.preventDefault();
                    router.push(donationRequestsPath);
                  }
                }}
                className={`${glassCard} group p-6 transition duration-300 hover:-translate-y-1 hover:border-rose-400/25 hover:shadow-2xl hover:shadow-rose-950/20 ${
                  card.clickable
                    ? "cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500/50"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-rose-100/60">
                      {card.title}
                    </p>

                    <div className="mt-4">
                      {loading ? (
                        <Loader2 className="h-7 w-7 animate-spin text-rose-400" />
                      ) : card.title === "Total Funding" ? (
                        <h3 className="text-2xl font-bold text-white sm:text-3xl">
                          ৳{card.value.toLocaleString("en-BD")}
                        </h3>
                      ) : (
                        <h3 className="text-3xl font-bold text-white">
                          {card.value.toLocaleString("en-BD")}
                        </h3>
                      )}
                    </div>
                  </div>

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.iconBg} ${card.iconColor} transition group-hover:scale-110`}
                  >
                    <Icon size={24} />
                  </div>
                </div>

                <p className="mt-4 text-xs text-rose-100/40">
                  {card.description}
                </p>

                {card.clickable && (
                  <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-rose-400 opacity-0 transition group-hover:opacity-100">
                    View all donation requests
                    <ArrowRight size={13} />
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Management */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Quick Management
          </h2>

          <p className="mt-1 text-sm text-rose-100/50">
            Quickly access your volunteer activities.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Link
            href={donationRequestsPath}
            className={`${glassCard} group flex items-center justify-between p-6 transition hover:-translate-y-1 hover:border-rose-400/30 hover:bg-rose-500/4`}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
                <ClipboardList size={27} />
              </div>

              <div>
                <h3 className="font-bold text-white">
                  All Donation Requests
                </h3>

                <p className="mt-1 text-sm text-rose-100/50">
                  View, filter, and update donation request statuses.
                </p>
              </div>
            </div>

            <ArrowRight
              className="shrink-0 text-rose-100/40 transition group-hover:translate-x-1 group-hover:text-rose-400"
              size={21}
            />
          </Link>

          <Link
            href="/dashboard/profile"
            className={`${glassCard} group flex items-center justify-between p-6 transition hover:-translate-y-1 hover:border-red-400/30 hover:bg-red-500/4`}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
                <UserRound size={27} />
              </div>

              <div>
                <h3 className="font-bold text-white">
                  My Profile
                </h3>

                <p className="mt-1 text-sm text-rose-100/50">
                  View and update your volunteer profile.
                </p>
              </div>
            </div>

            <ArrowRight
              className="shrink-0 text-rose-100/40 transition group-hover:translate-x-1 group-hover:text-red-400"
              size={21}
            />
          </Link>
        </div>
      </section>
    </div>
  );
}
