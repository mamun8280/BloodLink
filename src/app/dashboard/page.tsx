
"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import {
  Heart,
  Droplets,
  Clock,
  CheckCircle2,
  ArrowRight,
  MapPin,
  CalendarDays,
  Eye,
  Pencil,
  Trash2,
  Plus,
  Activity,
  Users,
  AlertCircle,
} from "lucide-react";

const stats = [
  {
    title: "Total Requests",
    value: 0,
    description: "All your donation requests",
    icon: Heart,
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
  },
  {
    title: "Pending",
    value: 0,
    description: "Waiting for a donor",
    icon: Clock,
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  {
    title: "In Progress",
    value: 0,
    description: "Donation in progress",
    icon: Activity,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
  },
  {
    title: "Completed",
    value: 0,
    description: "Successfully completed",
    icon: CheckCircle2,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },
];

type RequestStatus = "pending" | "inprogress" | "done" | "canceled";

type DonationRequest = {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  donationDate: string;
  donationTime: string;
  bloodGroup: string;
  status: RequestStatus;
  donorName?: string;
  donorEmail?: string;
};

function StatusBadge({ status }: { status: RequestStatus }) {
  const styles: Record<RequestStatus, string> = {
    pending: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    inprogress: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    done: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    canceled: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  };

  const labels: Record<RequestStatus, string> = {
    pending: "Pending",
    inprogress: "In Progress",
    done: "Completed",
    canceled: "Canceled",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export default function DonorDashboard() {
  const { data: session, isPending } = useSession();

  const user = session?.user;
  const userName = user?.name || "Donor";

  // Backend API connect করার পর এখানে real requests আসবে।
  const requests: DonationRequest[] = [];

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-500/20 border-t-red-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-8 pb-10 text-white">
      {/* Welcome Section */}
      <section className="relative overflow-hidden rounded-3xl border border-red-500/20 bg-gradient-to-br from-[#3b0d19] via-[#210b12] to-[#16080d] p-6 shadow-xl sm:p-8">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-red-600/20 blur-[80px]" />
        <div className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-rose-600/10 blur-[70px]" />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300">
              <Heart size={14} className="fill-red-400" />
              Donor Dashboard
            </div>

            <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">
              Welcome back,{" "}
              <span className="text-red-400">{userName}!</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-white/55 sm:text-base">
              Thank you for being a lifesaver. Keep track of your
              donation requests and make a difference in someone&apos;s life.
            </p>

            <Link
              href="/dashboard/create-donation-request"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-700"
            >
              <Plus size={18} />
              Create Donation Request
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-full border border-red-400/20 bg-red-500/10 md:flex">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-red-400/30 bg-red-500/10">
              <Heart size={48} className="fill-red-500 text-red-500" />
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold sm:text-xl">Overview</h2>
            <p className="mt-1 text-sm text-white/40">
              Your donation activity at a glance
            </p>
          </div>
          <Activity className="text-red-400" size={21} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className={`rounded-2xl border ${stat.border} bg-white/[0.03] p-5 transition hover:-translate-y-1 hover:bg-white/[0.05]`}
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}>
                    <Icon size={22} className={stat.color} />
                  </div>
                  <span className="text-3xl font-black text-white">
                    {stat.value}
                  </span>
                </div>

                <h3 className="mt-5 font-semibold text-white/90">
                  {stat.title}
                </h3>
                <p className="mt-1 text-xs text-white/40">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Requests */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <div className="flex items-center gap-2">
              <Droplets className="text-red-400" size={21} />
              <h2 className="text-lg font-bold">
                Recent Donation Requests
              </h2>
            </div>
            <p className="mt-1 text-sm text-white/40">
              Your latest donation requests
            </p>
          </div>

          <Link
            href="/dashboard/my-donation-requests"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-300 transition hover:bg-red-500/20"
          >
            View All Requests
            <ArrowRight size={16} />
          </Link>
        </div>

        {requests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-white/40">
                <tr>
                  <th className="px-5 py-4">Recipient</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Date & Time</th>
                  <th className="px-5 py-4">Blood Group</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/[0.06]">
                {requests.slice(0, 3).map((request) => (
                  <tr key={request._id}>
                    <td className="px-5 py-5 font-semibold">
                      {request.recipientName}
                    </td>
                    <td className="px-5 py-5">
                      <div className="flex items-center gap-1.5">
                        <MapPin size={14} className="text-red-400" />
                        {request.recipientDistrict},{" "}
                        {request.recipientUpazila}
                      </div>
                    </td>
                    <td className="px-5 py-5">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={14} className="text-red-400" />
                        {request.donationDate}
                      </div>
                      <p className="mt-1 text-xs text-white/40">
                        {request.donationTime}
                      </p>
                    </td>
                    <td className="px-5 py-5">
                      <span className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 font-bold text-red-400">
                        {request.bloodGroup}
                      </span>
                    </td>
                    <td className="px-5 py-5">
                      <StatusBadge status={request.status} />
                      {request.status === "inprogress" && (
                        <div className="mt-2 text-xs text-white/50">
                          {request.donorName}
                          <br />
                          {request.donorEmail}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-5">
                      <div className="flex gap-2">
                        <Link
                          href={`/donation-requests/${request._id}`}
                          title="View"
                          className="rounded-lg border border-white/10 bg-white/5 p-2"
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          href={`/dashboard/edit-donation-request/${request._id}`}
                          title="Edit"
                          className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-2 text-blue-400"
                        >
                          <Pencil size={16} />
                        </Link>
                        <button
                          type="button"
                          title="Delete"
                          className="rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-400"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {request.status === "inprogress" && (
                        <div className="mt-2 flex gap-2">
                          <button className="rounded-lg bg-emerald-500/10 px-2 py-1 text-xs text-emerald-400">
                            Done
                          </button>
                          <button className="rounded-lg bg-red-500/10 px-2 py-1 text-xs text-red-400">
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10">
              <AlertCircle size={30} className="text-red-400" />
            </div>

            <h3 className="mt-5 font-bold">
              No Donation Requests Yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-white/40">
              You haven&apos;t created any donation requests yet.
              Create your first request to get started.
            </p>

            <Link
              href="/dashboard/create-donation-request"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
            >
              <Plus size={17} />
              Create Request
            </Link>
          </div>
        )}
      </section>

      {/* Helpful Information */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-red-500/15 bg-gradient-to-br from-red-500/[0.08] to-transparent p-5">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-red-500/10 p-3">
              <Heart className="text-red-400" size={23} />
            </div>
            <div>
              <h3 className="font-bold">Your Donation Matters</h3>
              <p className="mt-2 text-sm leading-6 text-white/45">
                One blood donation can make a meaningful difference.
                Thank you for being part of our lifesaving community.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-white/5 p-3">
              <Users className="text-white/60" size={23} />
            </div>
            <div>
              <h3 className="font-bold">Manage Your Requests</h3>
              <p className="mt-2 text-sm leading-6 text-white/45">
                Keep your requests updated so donors can find the
                right opportunity to help.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
