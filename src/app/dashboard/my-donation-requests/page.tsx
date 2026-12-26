
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  Droplets,
  CalendarDays,
  Clock3,
  MapPin,
  Hospital,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Plus,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

type DonationRequest = {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: DonationStatus;
  donorName?: string;
  donorEmail?: string;
  createdAt?: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const LIMIT = 10;

const filters = [
  { label: "All Requests", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "inprogress" },
  { label: "Done", value: "done" },
  { label: "Canceled", value: "canceled" },
];

const statusStyles: Record<DonationStatus, string> = {
  pending:
    "bg-amber-500/15 text-amber-300 border-amber-400/20",
  inprogress:
    "bg-blue-500/15 text-blue-300 border-blue-400/20",
  done:
    "bg-emerald-500/15 text-emerald-300 border-emerald-400/20",
  canceled:
    "bg-red-500/15 text-red-300 border-red-400/20",
};

export default function MyDonationRequestsPage() {
  const router = useRouter();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRequests, setTotalRequests] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [deleteRequest, setDeleteRequest] =
    useState<DonationRequest | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Load logged-in donor's requests.
  useEffect(() => {
    let isActive = true;

    const loadRequests = async () => {
      setLoading(true);

      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          toast.error("Please login to continue.");
          router.push("/login");
          return;
        }

        const params = new URLSearchParams({
          page: String(page),
          limit: String(LIMIT),
        });

        if (activeFilter !== "all") {
          params.set("status", activeFilter);
        }

        const response = await fetch(
          `${API_URL}/api/donation-requests/my?${params.toString()}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load donation requests."
          );
        }

        if (!isActive) return;

        const list = Array.isArray(data.data)
          ? data.data
          : Array.isArray(data.requests)
            ? data.requests
            : [];

        setRequests(list);

        const pages = Number(
          data.pagination?.totalPages ?? data.totalPages ?? 1
        );

        const total = Number(
          data.pagination?.totalRequests ??
            data.pagination?.total ??
            data.total ??
            list.length
        );

        setTotalPages(Math.max(1, pages));
        setTotalRequests(total);
      } catch (error) {
        if (isActive) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Something went wrong."
          );

          setRequests([]);
          setTotalPages(1);
          setTotalRequests(0);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    void loadRequests();

    return () => {
      isActive = false;
    };
  }, [activeFilter, page, refreshKey, router]);

  // Search loaded requests.
  const filteredRequests = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return requests;

    return requests.filter((request) => {
      const searchableValues = [
        request.recipientName,
        request.recipientDistrict,
        request.recipientUpazila,
        request.bloodGroup,
        request.hospitalName,
        request.status,
      ];

      return searchableValues.some((value) =>
        String(value || "").toLowerCase().includes(keyword)
      );
    });
  }, [requests, search]);

  // View donation request details.
  const openDetails = (id: string) => {
    router.push(`/dashboard/my-donation-requests/${id}`);
  };

  // Edit donation request.
  const openEdit = (id: string) => {
    router.push(`/dashboard/my-donation-requests/${id}/edit`);
  };

  const handleRefresh = () => {
    setRefreshKey((current) => current + 1);
  };

  // Update donation status.
  const updateStatus = async (
    request: DonationRequest,
    status: "done" | "canceled"
  ) => {
    const confirmed = window.confirm(
      status === "done"
        ? "Are you sure this donation is completed?"
        : "Are you sure you want to cancel this donation?"
    );

    if (!confirmed) return;

    try {
      setUpdatingId(request._id);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        router.push("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/donation-requests/${request._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not update donation status."
        );
      }

      toast.success(
        status === "done"
          ? "Donation marked as completed."
          : "Donation canceled successfully."
      );

      setRefreshKey((current) => current + 1);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete donation request.
  const handleDelete = async () => {
    if (!deleteRequest) return;

    try {
      setDeleting(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please login again.");
        router.push("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/donation-requests/${deleteRequest._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete donation request."
        );
      }

      toast.success("Donation request deleted successfully!");

      setDeleteRequest(null);

      if (requests.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setRefreshKey((current) => current + 1);
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Delete failed."
      );
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (date: string) => {
    if (!date) return "N/A";

    const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

    if (dateOnly) {
      const [, year, month, day] = dateOnly;
      return `${day}/${month}/${year}`;
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_15%_20%,rgba(225,29,72,0.25),transparent_40%),radial-gradient(ellipse_at_85%_75%,rgba(190,18,60,0.2),transparent_40%),linear-gradient(135deg,#160910,#3b1020_50%,#190b13)] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-rose-300">
              <Droplets size={17} />
              BLOODLINK DASHBOARD
            </div>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              My Donation Requests
            </h1>

            <p className="mt-2 text-sm text-white/55">
              Manage and track all your blood donation requests.
            </p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm font-medium text-white transition hover:bg-white/15 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Main Panel */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5.5 shadow-2xl shadow-black/20 backdrop-blur-3xl">

          {/* Filters and Search */}
          <div className="border-b border-white/10 p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => {
                    if (activeFilter !== filter.value) {
                      setActiveFilter(filter.value);
                      setPage(1);
                    }
                  }}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                    activeFilter === filter.value
                      ? "border-rose-500/40 bg-rose-600 text-white shadow-lg shadow-rose-950/30"
                      : "border-white/10 bg-white/4 text-white/60 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            <div className="relative max-w-md">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search recipient, location, blood group..."
                className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-rose-500/50"
              />
            </div>

            <p className="mt-3 text-xs text-white/40">
              Showing {filteredRequests.length} requests on this page.
            </p>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex min-h-72 flex-col items-center justify-center gap-4">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-500/20 border-t-rose-500" />

                <p className="text-sm text-white/50">
                  Loading your requests...
                </p>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
                <div className="mb-4 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4">
                  <Droplets size={30} className="text-rose-400" />
                </div>

                <h3 className="text-lg font-semibold">
                  No donation requests found
                </h3>

                <p className="mt-2 max-w-sm text-sm text-white/45">
                  {search
                    ? "Try another search keyword."
                    : "You haven't created any donation requests in this category."}
                </p>

                {!search && activeFilter === "all" && (
                  <button
                    onClick={() =>
                      router.push("/dashboard/create-donation-request")
                    }
                    className="mt-5 rounded-xl bg-linear-to-r from-red-600 to-rose-600 px-5 py-3 text-sm font-semibold transition hover:brightness-110"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Plus size={16} />
                      Create Donation Request
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <table className="w-full min-w-287.5 text-left">
                <thead>
                  <tr className="border-b border-white/10 bg-black/10 text-xs uppercase tracking-wider text-white/40">
                    <th className="px-6 py-5">Recipient</th>
                    <th className="px-6 py-5">Location</th>
                    <th className="px-6 py-5">Donation Date & Time</th>
                    <th className="px-6 py-5">Blood Group</th>
                    <th className="px-6 py-5">Status</th>
                    <th className="px-6 py-5">Donor Info</th>
                    <th className="px-6 py-5">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRequests.map((request) => (
                    <tr
                      key={request._id}
                      className="border-b border-white/[0.07] transition hover:bg-white/[0.035]"
                    >
                      {/* Recipient */}
                      <td className="px-6 py-5">
                        <div className="font-semibold text-white">
                          {request.recipientName}
                        </div>

                        <div className="mt-1 flex items-center gap-1.5 text-xs text-white/40">
                          <Hospital size={13} />
                          {request.hospitalName || "Hospital not specified"}
                        </div>
                      </td>

                      {/* Location */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-1.5 text-sm text-white/75">
                          <MapPin size={14} className="text-rose-400" />
                          {request.recipientDistrict}
                        </div>

                        <div className="mt-1 pl-5 text-xs text-white/40">
                          {request.recipientUpazila}
                        </div>
                      </td>

                      {/* Date and Time */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-sm text-white/75">
                          <CalendarDays
                            size={14}
                            className="text-rose-400"
                          />
                          {formatDate(request.donationDate)}
                        </div>

                        <div className="mt-1 flex items-center gap-2 pl-6 text-xs text-white/40">
                          <Clock3 size={12} />
                          {request.donationTime || "N/A"}
                        </div>
                      </td>

                      {/* Blood Group */}
                      <td className="px-6 py-5">
                        <span className="inline-flex h-10 min-w-10 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-500/10 px-2 font-bold text-rose-300">
                          {request.bloodGroup}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${
                            statusStyles[request.status] ||
                            statusStyles.pending
                          }`}
                        >
                          {request.status === "inprogress"
                            ? "In Progress"
                            : request.status}
                        </span>
                      </td>

                      {/* Donor Info */}
                      <td className="px-6 py-5">
                        {request.status === "inprogress" ? (
                          <div>
                            <p className="text-sm font-medium text-white/80">
                              {request.donorName || "Donor assigned"}
                            </p>

                            <p className="mt-1 text-xs text-white/40">
                              {request.donorEmail || "Email unavailable"}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-white/30">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">

                          {/* View */}
                          <button
                            onClick={() => openDetails(request._id)}
                            title="View Details"
                            className="rounded-lg border border-white/10 bg-white/6 p-2.5 text-white/70 transition hover:border-blue-400/30 hover:bg-blue-500/15 hover:text-blue-300"
                          >
                            <Eye size={16} />
                          </button>

                          {/* Edit: Pending only */}
                          {request.status === "pending" && (
                            <button
                              onClick={() => openEdit(request._id)}
                              title="Edit Request"
                              className="rounded-lg border border-white/10 bg-white/6 p-2.5 text-white/70 transition hover:border-amber-400/30 hover:bg-amber-500/15 hover:text-amber-300"
                            >
                              <Pencil size={16} />
                            </button>
                          )}

                          {/* Delete: Pending only */}
                          {request.status === "pending" && (
                            <button
                              onClick={() => setDeleteRequest(request)}
                              title="Delete Request"
                                className="rounded-lg border border-white/10 bg-white/6 p-2.5 text-white/70 transition hover:border-red-400/30 hover:bg-red-500/15 hover:text-red-300"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}

                          {/* Done and Cancel: In Progress only */}
                          {request.status === "inprogress" && (
                            <>
                              <button
                                onClick={() => updateStatus(request, "done")}
                                disabled={updatingId === request._id}
                                title="Mark as Done"
                                className="rounded-lg border border-emerald-400/20 bg-emerald-500/10 p-2.5 text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-40"
                              >
                                <CheckCircle2 size={16} />
                              </button>

                              <button
                                onClick={() =>
                                  updateStatus(request, "canceled")
                                }
                                disabled={updatingId === request._id}
                                title="Cancel Donation"
                                className="rounded-lg border border-red-400/20 bg-red-500/10 p-2.5 text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
                              >
                                <XCircle size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {!loading && requests.length > 0 && (
            <div className="flex flex-col justify-between gap-4 border-t border-white/10 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
              <p className="text-sm text-white/45">
                Page {page} of {totalPages}
                {totalRequests > 0 && ` • ${totalRequests} total requests`}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setPage((current) => Math.max(1, current - 1))
                  }
                  disabled={page <= 1}
                  className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  onClick={() =>
                    setPage((current) =>
                      Math.min(totalPages, current + 1)
                    )
                  }
                  disabled={page >= totalPages}
                  className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/70 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Create Request */}
        <button
          onClick={() =>
            router.push("/dashboard/create-donation-request")
          }
          className="mt-6 rounded-xl bg-linear-to-r from-red-600 via-rose-600 to-red-600 px-5 py-3 text-sm font-semibold shadow-lg shadow-rose-950/30 transition hover:brightness-110"
        >
          <span className="inline-flex items-center gap-2">
            <Plus size={16} />
            Create New Request
          </span>
        </button>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteRequest}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setDeleteRequest(null);
          }
        }}
      >
        <AlertDialogContent className="border border-white/10 bg-[#25101b] text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-xl font-bold">
              <AlertTriangle className="text-red-400" size={21} />
              Delete Donation Request?
            </AlertDialogTitle>

            <AlertDialogDescription className="text-white/60">
              Are you sure you want to delete the donation request for{" "}
              <span className="font-semibold text-rose-300">
                {deleteRequest?.recipientName}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
              className="border-white/15 bg-white/5 text-white hover:bg-white/10 hover:text-white"
            >
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={() => void handleDelete()}
              disabled={deleting}
              className="bg-linear-to-r from-red-600 to-rose-600 text-white hover:brightness-110"
            >
              {deleting ? "Deleting..." : "Continue"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
