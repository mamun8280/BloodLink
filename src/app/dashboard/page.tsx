
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  Droplets,
  MapPin,
  Plus,
  HeartPulse,
  ClipboardList,
  CheckCircle2,
  CircleAlert,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type DonationStatus =
  | "pending"
  | "inprogress"
  | "done"
  | "canceled";

type DonationRequest = {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  status: DonationStatus;
  donorName?: string | null;
  donorEmail?: string | null;
  createdAt?: string;
};

type UserRole = "donor" | "volunteer" | "admin";

type DashboardStats = {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  canceled: number;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const statusStyles: Record<DonationStatus, string> = {
  pending: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  inprogress: "border-blue-400/25 bg-blue-400/10 text-blue-300",
  done: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  canceled: "border-rose-400/25 bg-rose-400/10 text-rose-300",
};

const glassCard =
  "rounded-2xl border border-white/15 bg-white/[0.06] shadow-[0_15px_45px_rgba(0,0,0,0.16)] backdrop-blur-2xl";

const initialStats: DashboardStats = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
  canceled: 0,
};

export default function DonorDashboard() {
  const router = useRouter();

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        role?: UserRole;
      }
    | undefined;

  const role = user?.role;

  const [stats, setStats] =
    useState<DashboardStats>(initialStats);

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Redirect Admin and Volunteer to their own dashboards.
  useEffect(() => {
    if (sessionLoading) return;

    if (role === "admin") {
      router.replace("/dashboard/admin");
    } else if (role === "volunteer") {
      router.replace("/dashboard/volunteer");
    }
  }, [role, sessionLoading, router]);

  // Fetch authenticated donor's dashboard information.
  const fetchDashboard = useCallback(
    async (showLoader = false) => {
      try {
        if (showLoader) {
          setRefreshing(true);
        }

        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Authentication token not found. Please login again.");
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        // Fetch total count, status counts and latest 3 requests.
        const endpoints = [
          `${API_URL}/api/donation-requests/my?page=1&limit=3`,
          `${API_URL}/api/donation-requests/my?status=pending&page=1&limit=1`,
          `${API_URL}/api/donation-requests/my?status=inprogress&page=1&limit=1`,
          `${API_URL}/api/donation-requests/my?status=done&page=1&limit=1`,
          `${API_URL}/api/donation-requests/my?status=canceled&page=1&limit=1`,
        ];

        const responses = await Promise.all(
          endpoints.map((url) =>
            fetch(url, {
              method: "GET",
              headers,
              cache: "no-store",
            })
          )
        );

        const results = await Promise.all(
          responses.map(async (response) => {
            const result = await response.json();

            if (!response.ok || !result.success) {
              throw new Error(
                result.message || "Failed to load donation requests."
              );
            }

            return result;
          })
        );

        const [allResult, pendingResult, inProgressResult, doneResult, canceledResult] =
          results;

        const latestRequests: DonationRequest[] = Array.isArray(
          allResult.data
        )
          ? allResult.data
          : [];

        setRequests(latestRequests);

        setStats({
          total: Number(allResult.pagination?.total || 0),
          pending: Number(pendingResult.pagination?.total || 0),
          inProgress: Number(inProgressResult.pagination?.total || 0),
          completed: Number(doneResult.pagination?.total || 0),
          canceled: Number(canceledResult.pagination?.total || 0),
        });

        setError("");
      } catch (err) {
        console.error("Donor Dashboard Error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load your dashboard information."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  // Defer the initial request to avoid synchronous state updates in the effect.
  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        void fetchDashboard();
      }
    });

    return () => {
      active = false;
    };
  }, [fetchDashboard]);

  const formatDate = (date: string) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const statCards = [
    {
      label: "Total Requests",
      value: stats.total,
      icon: ClipboardList,
      color: "text-rose-300",
      iconBg: "bg-rose-500/15",
      glow: "group-hover:shadow-rose-500/10",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock3,
      color: "text-amber-300",
      iconBg: "bg-amber-500/15",
      glow: "group-hover:shadow-amber-500/10",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      icon: HeartPulse,
      color: "text-blue-300",
      iconBg: "bg-blue-500/15",
      glow: "group-hover:shadow-blue-500/10",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      color: "text-emerald-300",
      iconBg: "bg-emerald-500/15",
      glow: "group-hover:shadow-emerald-500/10",
    },
    {
      label: "Cancelled",
      value: stats.canceled,
      icon: CircleAlert,
      color: "text-rose-300",
      iconBg: "bg-rose-500/15",
      glow: "group-hover:shadow-rose-500/10",
    },
  ];

  if (
    sessionLoading ||
    role === "admin" ||
    role === "volunteer"
  ) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto size-10 animate-spin rounded-full border-2 border-rose-500/20 border-t-rose-400" />

          <p className="mt-4 text-sm text-white/45">
            {sessionLoading
              ? "Loading your dashboard..."
              : "Redirecting to your dashboard..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative space-y-8 pb-10">
      {/* Welcome section */}
      <section className="relative isolate overflow-hidden rounded-[28px] border border-white/20 bg-white/[0.07] p-6 shadow-[0_25px_80px_rgba(0,0,0,0.25)] backdrop-blur-3xl sm:p-9">
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-white/70 to-transparent" />

        <div className="pointer-events-none absolute -right-20 -top-24 -z-10 size-72 rounded-full bg-red-500/20 blur-[100px]" />

        <div className="pointer-events-none absolute -bottom-28 right-1/3 -z-10 size-72 rounded-full bg-rose-600/15 blur-[110px]" />

        <div className="pointer-events-none absolute -left-20 bottom-0 -z-10 size-52 rounded-full bg-pink-500/10 blur-[90px]" />

        <div className="relative z-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-300/25 bg-rose-400/10 px-4 py-2 text-xs font-semibold text-rose-200 backdrop-blur-xl">
              <HeartPulse className="size-4" />
              Donor Dashboard
            </div>

            <p className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-red-300">
              Welcome to BloodLink
            </p>

            <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Welcome back,
              <br className="hidden sm:block" />{" "}
              <span className="bg-linear-to-r from-red-400 via-rose-300 to-pink-300 bg-clip-text text-transparent">
                {user?.name || "Donor"}!
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-white/55 sm:text-base">
              Every donation request is an opportunity to save a life.
              Manage your requests and make a difference in your community.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/dashboard/create-donation-request"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-red-600 via-rose-600 to-red-600 px-5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(225,29,72,0.3)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_15px_35px_rgba(225,29,72,0.4)]"
              >
                <Plus className="size-4" />
                Create Donation Request
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/dashboard/profile"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-5 text-sm font-semibold text-white/80 backdrop-blur-xl transition hover:border-white/30 hover:bg-white/10 hover:text-white"
              >
                <HeartPulse className="size-4 text-rose-300" />
                My Profile
              </Link>
            </div>
          </div>

          <div className="hidden shrink-0 sm:flex sm:items-center sm:justify-center">
            <div className="relative flex size-36 items-center justify-center rounded-full border border-rose-300/20 bg-linear-to-br from-red-500/15 to-rose-500/5 shadow-[0_0_70px_rgba(225,29,72,0.12)] backdrop-blur-2xl lg:size-44">
              <div className="absolute inset-3 rounded-full border border-white/10" />
              <div className="absolute inset-6 rounded-full border border-rose-300/10" />

              <Droplets className="size-16 fill-rose-500/20 text-rose-300 lg:size-20" />

              <span className="absolute -right-2 top-5 flex size-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 shadow-lg backdrop-blur-xl">
                <HeartPulse className="size-4 text-red-300" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-rose-400">
              Your activity
            </p>

            <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
              Dashboard Overview
            </h2>

            <p className="mt-1 text-sm text-white/45">
              Your donation activity at a glance.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchDashboard(true)}
            disabled={refreshing || loading}
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/6 px-4 text-xs font-semibold text-white/70 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-50 sm:self-center"
          >
            <RefreshCw
              className={`size-3.5 ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div className="mb-5 flex flex-col gap-3 rounded-xl border border-rose-400/20 bg-rose-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-rose-300" />

              <div>
                <p className="text-sm font-semibold text-rose-200">
                  Unable to load dashboard data
                </p>

                <p className="mt-1 text-xs leading-5 text-rose-200/65">
                  {error}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void fetchDashboard(true)}
              disabled={refreshing}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-rose-300/20 bg-rose-500/10 px-3 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20 disabled:opacity-50 sm:self-center"
            >
              <RefreshCw
                className={`size-3.5 ${
                  refreshing ? "animate-spin" : ""
                }`}
              />
              Try Again
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className={`group relative overflow-hidden rounded-2xl border border-white/15 bg-white/6 p-5 shadow-[0_12px_35px_rgba(0,0,0,0.14)] backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-rose-400/25 hover:shadow-xl ${stat.glow}`}
              >
                <div className="pointer-events-none absolute -right-10 -top-10 size-28 rounded-full bg-rose-500/10 blur-3xl transition group-hover:bg-rose-500/20" />

                <div className="relative flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white/50">
                      {stat.label}
                    </p>

                    <p className="mt-3 text-4xl font-black tabular-nums text-white">
                      {loading ? "—" : stat.value.toLocaleString()}
                    </p>
                  </div>

                  <div
                    className={`flex size-13 shrink-0 items-center justify-center rounded-2xl border border-white/10 ${stat.iconBg}`}
                  >
                    <Icon className={`size-6 ${stat.color}`} />
                  </div>
                </div>

                <div className="relative mt-5 h-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-1/3 rounded-full bg-linear-to-r from-red-500 to-rose-400 opacity-70" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent requests */}
      {!loading && requests.length > 0 && (
        <section className={`${glassCard} overflow-hidden`}>
          <div className="flex flex-col justify-between gap-3 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:px-6 sm:py-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-400">
                Your activity
              </p>

              <h2 className="mt-2 text-xl font-bold text-white">
                Recent Donation Requests
              </h2>

              <p className="mt-1 text-sm text-white/45">
                Your latest three donation requests.
              </p>
            </div>

            <Link
              href="/dashboard/my-donation-requests"
              className="inline-flex items-center gap-2 self-start rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-300 transition hover:border-rose-400/40 hover:bg-rose-500/15 sm:self-center"
            >
              View All Requests
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 bg-white/2.5 text-[11px] uppercase tracking-wider text-white/40">
                  <th className="px-6 py-4 font-semibold">Recipient</th>
                  <th className="px-6 py-4 font-semibold">Location</th>
                  <th className="px-6 py-4 font-semibold">Blood Group</th>
                  <th className="px-6 py-4 font-semibold">Date & Time</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <tr
                    key={request._id}
                    className="border-b border-white/6 transition hover:bg-white/[0.035] last:border-0"
                  >
                    <td className="px-6 py-5 text-sm font-semibold text-white">
                      {request.recipientName}

                      {request.status === "inprogress" && (
                        <p className="mt-1 text-xs font-normal text-white/40">
                          Donor: {request.donorName || "—"}
                          {request.donorEmail
                            ? ` · ${request.donorEmail}`
                            : ""}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-5 text-sm text-white/55">
                      {request.recipientUpazila},{" "}
                      {request.recipientDistrict}
                    </td>

                    <td className="px-6 py-5">
                      <span className="inline-flex rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-1.5 text-xs font-bold text-rose-300">
                        {request.bloodGroup}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-sm text-white/55">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="size-3.5 text-rose-400" />
                        {formatDate(request.donationDate)}
                      </div>

                      <div className="mt-2 flex items-center gap-2 text-xs text-white/40">
                        <Clock3 className="size-3.5" />
                        {request.donationTime || "—"}
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${statusStyles[request.status] || statusStyles.pending}`}
                      >
                        {request.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 p-4 md:hidden">
            {requests.map((request) => (
              <div
                key={request._id}
                className="rounded-2xl border border-white/10 bg-white/4 p-4 backdrop-blur-xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-white">
                      {request.recipientName}
                    </h3>

                    <p className="mt-2 flex items-center gap-1.5 text-xs text-white/45">
                      <MapPin className="size-3.5 shrink-0 text-rose-400" />
                      {request.recipientUpazila},{" "}
                      {request.recipientDistrict}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-lg border border-rose-400/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-300">
                    {request.bloodGroup}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                  <div className="space-y-1.5 text-xs text-white/45">
                    <p className="flex items-center gap-1.5">
                      <CalendarDays className="size-3.5 text-rose-400" />
                      {formatDate(request.donationDate)}
                    </p>

                    <p className="flex items-center gap-1.5">
                      <Clock3 className="size-3.5" />
                      {request.donationTime || "—"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${statusStyles[request.status] || statusStyles.pending}`}
                  >
                    {request.status}
                  </span>
                </div>

                {request.status === "inprogress" && (
                  <div className="mt-3 border-t border-white/10 pt-3 text-xs text-white/45">
                    Donor: {request.donorName || "—"}
                    {request.donorEmail
                      ? ` · ${request.donorEmail}`
                      : ""}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {!loading && !error && requests.length === 0 && (
        <section className={`${glassCard} p-8 text-center sm:p-10`}>
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-500/10">
            <Droplets className="size-8 text-rose-300" />
          </div>

          <h2 className="mt-5 text-lg font-bold text-white">
            No Donation Requests Yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/45">
            You have not created any donation requests yet. Create your
            first request to get started.
          </p>

          <Link
            href="/dashboard/create-donation-request"
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-red-600 to-rose-600 px-5 text-sm font-bold text-white transition hover:opacity-90"
          >
            <Plus className="size-4" />
            Create Donation Request
          </Link>
        </section>
      )}

      {/* Profile reminder */}
      <section className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-5 shadow-[0_12px_35px_rgba(0,0,0,0.12)] backdrop-blur-2xl sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-rose-500/10 blur-[80px]" />

        <div className="relative flex items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-500/10">
            <CircleAlert className="size-5 text-rose-300" />
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white sm:text-base">
              Keep your profile updated
            </h3>

            <p className="mt-2 max-w-2xl text-xs leading-6 text-white/45 sm:text-sm">
              Make sure your blood group and location are correct so
              people can connect with you when needed.
            </p>

            <Link
              href="/dashboard/profile"
              className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-rose-300 transition hover:text-rose-200"
            >
              Update Profile
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
