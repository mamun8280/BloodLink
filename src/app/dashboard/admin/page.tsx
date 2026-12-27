
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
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
  UserCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Activity,
  CalendarDays,
  Mail,
  Droplets,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type DashboardStats = {
  totalUsers: number;
  totalDonors: number;
  totalVolunteers: number;
  totalDonationRequests: number;
  pendingRequests: number;
  inProgressRequests: number;
  completedDonations: number;
  cancelledRequests: number;
  totalFunding: number;
  successfulContributions: number;
  currency: string;
};

type DonationRequest = {
  _id: string;
  recipientName?: string;
  requesterName?: string;
  bloodGroup?: string;
  recipientDistrict?: string;
  recipientUpazila?: string;
  donationDate?: string;
  status?: string;
  createdAt?: string;
};

type RecentUser = {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
  role?: string;
  status?: string;
  createdAt?: string;
};

type RecentFunding = {
  _id: string;
  userName?: string;
  userEmail?: string;
  amount?: number;
  currency?: string;
  paymentStatus?: string;
  createdAt?: string;
};

type RecentActivity = {
  donationRequests: DonationRequest[];
  users: RecentUser[];
  fundings: RecentFunding[];
};

const defaultStats: DashboardStats = {
  totalUsers: 0,
  totalDonors: 0,
  totalVolunteers: 0,
  totalDonationRequests: 0,
  pendingRequests: 0,
  inProgressRequests: 0,
  completedDonations: 0,
  cancelledRequests: 0,
  totalFunding: 0,
  successfulContributions: 0,
  currency: "BDT",
};

const defaultActivity: RecentActivity = {
  donationRequests: [],
  users: [],
  fundings: [],
};

function formatDate(date?: string) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatAmount(amount?: number, currency = "BDT") {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount ?? 0);
  } catch {
    return `৳${(amount ?? 0).toLocaleString("en-BD")}`;
  }
}

function formatStatus(status?: string) {
  switch (status?.toLowerCase()) {
    case "pending":
      return "Pending";
    case "inprogress":
      return "In Progress";
    case "done":
      return "Completed";
    case "canceled":
      return "Cancelled";
    case "successful":
      return "Successful";
    case "failed":
      return "Failed";
    case "active":
      return "Active";
    case "blocked":
      return "Blocked";
    default:
      return status || "Unknown";
  }
}

function StatusBadge({ status }: { status?: string }) {
  const normalized = status?.toLowerCase();

  const styles: Record<string, string> = {
    pending: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    inprogress: "bg-blue-500/10 text-blue-300 border-blue-500/20",
    done: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    canceled: "bg-red-500/10 text-red-300 border-red-500/20",
    successful: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    failed: "bg-red-500/10 text-red-300 border-red-500/20",
    active: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    blocked: "bg-red-500/10 text-red-300 border-red-500/20",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${
        styles[normalized || ""] ||
        "border-white/10 bg-white/5 text-rose-100/60"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="py-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-rose-300/50">
        <Activity size={22} />
      </div>
      <p className="mt-3 text-sm text-rose-100/45">{message}</p>
    </div>
  );
}

export default function AdminDashboard() {
  const { data: session } = authClient.useSession();

  const [stats, setStats] = useState<DashboardStats>(defaultStats);
  const [activity, setActivity] =
    useState<RecentActivity>(defaultActivity);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async (showLoader = false) => {
    try {
      // Manual refresh থেকে loader দেখাবে।
      // Initial useEffect call-এ synchronous state update হবে না।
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

      const response = await fetch(
        `${API_URL}/api/admin/dashboard/stats`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load dashboard."
        );
      }

      const statistics = result.data?.statistics;
      const recentActivity = result.data?.recentActivity;

      if (!statistics) {
        throw new Error(
          "Dashboard statistics were not found in the API response. Please check the backend API."
        );
      }

      setStats({
        totalUsers: statistics.totalUsers ?? 0,
        totalDonors: statistics.totalDonors ?? 0,
        totalVolunteers: statistics.totalVolunteers ?? 0,
        totalDonationRequests:
          statistics.totalDonationRequests ?? 0,
        pendingRequests: statistics.pendingRequests ?? 0,
        inProgressRequests: statistics.inProgressRequests ?? 0,
        completedDonations: statistics.completedDonations ?? 0,
        cancelledRequests: statistics.cancelledRequests ?? 0,
        totalFunding: statistics.totalFunding ?? 0,
        successfulContributions:
          statistics.successfulContributions ?? 0,
        currency: statistics.currency || "BDT",
      });

      setActivity({
        donationRequests:
          recentActivity?.donationRequests ?? [],
        users: recentActivity?.users ?? [],
        fundings: recentActivity?.fundings ?? [],
      });

      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial dashboard data loading
  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      if (!active) return;
      await fetchDashboard();
    };

    void loadDashboard();

    return () => {
      active = false;
    };
  }, [fetchDashboard]);

  const adminName = session?.user?.name || "Admin";

  const glassCard =
    "rounded-2xl border border-white/10 bg-white/[0.04] shadow-xl shadow-black/10 backdrop-blur-xl";

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      description: "All registered accounts",
      icon: Users,
      iconBg: "bg-violet-500/15",
      iconColor: "text-violet-400",
      href: "/dashboard/admin/all-users",
    },
    {
      title: "Total Donors",
      value: stats.totalDonors,
      description: "Registered donor accounts",
      icon: HeartPulse,
      iconBg: "bg-rose-500/15",
      iconColor: "text-rose-400",
      href: "/dashboard/admin/all-users",
    },
    {
      title: "Total Volunteers",
      value: stats.totalVolunteers,
      description: "Registered volunteer accounts",
      icon: UserCheck,
      iconBg: "bg-cyan-500/15",
      iconColor: "text-cyan-400",
      href: "/dashboard/admin/all-users",
    },
    {
      title: "Donation Requests",
      value: stats.totalDonationRequests,
      description: "Total blood donation requests",
      icon: ClipboardList,
      iconBg: "bg-red-500/15",
      iconColor: "text-red-400",
      href: "/dashboard/admin/all-blood-donation-request",
    },
    {
      title: "Pending Requests",
      value: stats.pendingRequests,
      description: "Waiting for donation",
      icon: Clock,
      iconBg: "bg-amber-500/15",
      iconColor: "text-amber-400",
      href: "/dashboard/admin/all-blood-donation-request",
    },
    {
      title: "In Progress",
      value: stats.inProgressRequests,
      description: "Donation process ongoing",
      icon: Activity,
      iconBg: "bg-blue-500/15",
      iconColor: "text-blue-400",
      href: "/dashboard/admin/all-blood-donation-request",
    },
    {
      title: "Completed Donations",
      value: stats.completedDonations,
      description: "Successfully completed donations",
      icon: CheckCircle2,
      iconBg: "bg-emerald-500/15",
      iconColor: "text-emerald-400",
      href: "/dashboard/admin/all-blood-donation-request",
    },
    {
      title: "Cancelled Requests",
      value: stats.cancelledRequests,
      description: "Cancelled donation requests",
      icon: XCircle,
      iconBg: "bg-orange-500/15",
      iconColor: "text-orange-400",
      href: "/dashboard/admin/all-blood-donation-request",
    },
    {
      title: "Total Funding",
      value: formatAmount(stats.totalFunding, stats.currency),
      description: "Total verified successful funding",
      icon: Wallet,
      iconBg: "bg-amber-500/15",
      iconColor: "text-amber-400",
      href: "/dashboard/funding",
      isAmount: true,
    },
    {
      title: "Successful Contributions",
      value: stats.successfulContributions,
      description: "Verified successful payments",
      icon: Droplets,
      iconBg: "bg-pink-500/15",
      iconColor: "text-pink-400",
      href: "/dashboard/funding",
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
              Admin Dashboard
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Welcome back, {adminName}!
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-rose-100/70 sm:text-base">
              Manage BloodLink, monitor donation activities, and
              help connect blood donors with people who need them.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/dashboard/admin/all-users"
                className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-rose-600 to-red-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-red-950/30 transition hover:-translate-y-0.5 hover:from-rose-500 hover:to-red-500"
              >
                Manage Users
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/dashboard/admin/create-donation-request"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/6 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-rose-400/30 hover:bg-white/10"
              >
                Create Donation Request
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
              A complete overview of BloodLink activities.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchDashboard(true)}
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
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={() => void fetchDashboard(true)}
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
              <Link
                href={card.href}
                key={card.title}
                className={`${glassCard} group block p-6 transition duration-300 hover:-translate-y-1 hover:border-rose-400/25 hover:shadow-2xl hover:shadow-rose-950/20`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-rose-100/60">
                      {card.title}
                    </p>

                    <div className="mt-4">
                      {loading ? (
                        <Loader2 className="h-7 w-7 animate-spin text-rose-400" />
                      ) : (
                        <h3
                          className={`wrap-break-word font-bold text-white ${
                            "isAmount" in card && card.isAmount
                              ? "text-2xl"
                              : "text-3xl"
                          }`}
                        >
                          {typeof card.value === "number"
                            ? card.value.toLocaleString("en-BD")
                            : card.value}
                        </h3>
                      )}
                    </div>
                  </div>

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${card.iconBg} ${card.iconColor} transition group-hover:scale-110`}
                  >
                    <Icon size={24} />
                  </div>
                </div>

                <p className="mt-4 text-xs text-rose-100/40">
                  {card.description}
                </p>

                <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-rose-400 opacity-0 transition group-hover:opacity-100">
                  View Details
                  <ArrowRight size={13} />
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Donation Requests */}
      <section className={glassCard}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-white">
              Recent Donation Requests
            </h2>
            <p className="mt-1 text-sm text-rose-100/45">
              Latest blood donation requests on BloodLink.
            </p>
          </div>

          <Link
            href="/dashboard/admin/all-blood-donation-request"
            className="inline-flex items-center gap-1 text-sm font-semibold text-rose-400 transition hover:text-rose-300"
          >
            View All <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="animate-spin text-rose-400" size={25} />
          </div>
        ) : activity.donationRequests.length === 0 ? (
          <EmptyState message="No donation requests found yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-162.5 text-left">
              <thead className="bg-white/2.5 text-xs uppercase tracking-wider text-rose-100/40">
                <tr>
                  <th className="px-6 py-4 font-semibold">Recipient</th>
                  <th className="px-6 py-4 font-semibold">Blood Group</th>
                  <th className="px-6 py-4 font-semibold">Location</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {activity.donationRequests.map((request) => (
                  <tr
                    key={request._id}
                    className="transition hover:bg-white/2.5"
                  >
                    <td className="px-6 py-4">
                      <p className="font-medium text-white">
                        {request.recipientName || "N/A"}
                      </p>
                      <p className="mt-1 text-xs text-rose-100/40">
                        By {request.requesterName || "Unknown"}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-lg bg-rose-500/10 px-2.5 py-1 font-semibold text-rose-300">
                        {request.bloodGroup || "N/A"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-rose-100/60">
                      {[request.recipientUpazila, request.recipientDistrict]
                        .filter(Boolean)
                        .join(", ") || "N/A"}
                    </td>

                    <td className="px-6 py-4 text-sm text-rose-100/60">
                      {formatDate(
                        request.donationDate || request.createdAt
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={request.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recent Users and Funding */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent Users */}
        <section className={glassCard}>
          <div className="flex items-center justify-between gap-3 border-b border-white/10 p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-white">
                Recent Registered Users
              </h2>
              <p className="mt-1 text-sm text-rose-100/45">
                Latest members who joined BloodLink.
              </p>
            </div>

            <Link
              href="/dashboard/admin/all-users"
              className="shrink-0 text-sm font-semibold text-rose-400 transition hover:text-rose-300"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin text-rose-400" size={25} />
            </div>
          ) : activity.users.length === 0 ? (
            <EmptyState message="No registered users found yet." />
          ) : (
            <div className="divide-y divide-white/5">
              {activity.users.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center justify-between gap-3 p-5 transition hover:bg-white/2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {user.image ? (
                     <Image
                        src={user.image}
                        alt={user.name || "User"}
                        width={44}
                        height={44}
                        className="h-11 w-11 shrink-0 rounded-full border border-white/10 object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-rose-300">
                        <Users size={19} />
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {user.name || "Unnamed User"}
                      </p>
                      <p className="mt-1 flex items-center gap-1 truncate text-xs text-rose-100/40">
                        <Mail size={12} />
                        {user.email || "No email"}
                      </p>
                      <p className="mt-1 text-xs text-rose-100/35">
                        Joined {formatDate(user.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <span className="rounded-full border border-rose-400/15 bg-rose-500/10 px-2.5 py-1 text-xs capitalize text-rose-300">
                      {user.role || "Donor"}
                    </span>
                    <StatusBadge status={user.status || "active"} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Funding */}
        <section className={glassCard}>
          <div className="flex items-center justify-between gap-3 border-b border-white/10 p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-white">
                Recent Funding Activity
              </h2>
              <p className="mt-1 text-sm text-rose-100/45">
                Latest contributions to BloodLink.
              </p>
            </div>

            <Link
              href="/dashboard/funding"
              className="shrink-0 text-sm font-semibold text-rose-400 transition hover:text-rose-300"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin text-rose-400" size={25} />
            </div>
          ) : activity.fundings.length === 0 ? (
            <EmptyState message="No funding activity found yet." />
          ) : (
            <div className="divide-y divide-white/5">
              {activity.fundings.map((funding) => (
                <div
                  key={funding._id}
                  className="flex items-center justify-between gap-3 p-5 transition hover:bg-white/2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-amber-300">
                      <Wallet size={19} />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {funding.userName || "Unknown Donor"}
                      </p>
                      <p className="mt-1 truncate text-xs text-rose-100/40">
                        {funding.userEmail || "No email"}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-rose-100/35">
                        <CalendarDays size={12} />
                        {formatDate(funding.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <p className="text-sm font-bold text-white">
                      {formatAmount(
                        funding.amount,
                        funding.currency || "BDT"
                      )}
                    </p>
                    <StatusBadge status={funding.paymentStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Quick Management */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            Quick Management
          </h2>
          <p className="mt-1 text-sm text-rose-100/50">
            Quickly access your administrative tasks.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Link
            href="/dashboard/admin/all-users"
            className={`${glassCard} group flex items-center justify-between p-6 transition hover:-translate-y-1 hover:border-rose-400/30 hover:bg-rose-500/4`}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
                <Users size={27} />
              </div>

              <div>
                <h3 className="font-bold text-white">
                  Manage All Users
                </h3>
                <p className="mt-1 text-sm text-rose-100/50">
                  View users and manage their roles and status.
                </p>
              </div>
            </div>

            <ArrowRight
              className="shrink-0 text-rose-100/40 transition group-hover:translate-x-1 group-hover:text-rose-400"
              size={21}
            />
          </Link>

          <Link
            href="/dashboard/admin/all-blood-donation-request"
            className={`${glassCard} group flex items-center justify-between p-6 transition hover:-translate-y-1 hover:border-red-400/30 hover:bg-red-500/4`}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
                <ClipboardList size={27} />
              </div>

              <div>
                <h3 className="font-bold text-white">
                  Manage Donation Requests
                </h3>
                <p className="mt-1 text-sm text-rose-100/50">
                  View, edit, delete, and update donation requests.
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
