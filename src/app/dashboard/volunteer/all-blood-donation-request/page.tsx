
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Droplet,
  CalendarDays,
  MapPin,
  Clock,
  User,
  Phone,
  Building2,
  Filter,
  Loader2,
  AlertCircle,
  Mail,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

type DonationRequest = {
  _id: string;
  requesterName?: string;
  requesterEmail?: string;
  requesterPhone?: string;
  recipientName?: string;
  recipientDistrict?: string;
  recipientUpazila?: string;
  district?: string;
  upazila?: string;
  bloodGroup?: string;
  donationDate?: string;
  donationTime?: string;
  hospitalName?: string;
  fullAddress?: string;
  contactNumber?: string;
  phone?: string;
  message?: string;
  requestMessage?: string;
  status?: DonationStatus;
  createdAt?: string;
  email?: string;
  requester?: {
    name?: string;
    email?: string;
    phone?: string;
    phoneNumber?: string;
  };
  user?: {
    name?: string;
    email?: string;
    phone?: string;
    phoneNumber?: string;
  };
};

type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const initialPagination: Pagination = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

const statusOptions: DonationStatus[] = [
  "pending",
  "inprogress",
  "done",
];

const bloodGroups = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

function normalizeStatus(status?: string): DonationStatus {
  if (status === "in-progress" || status === "inprogress") {
    return "inprogress";
  }

  if (status === "done") return "done";
  if (status === "canceled" || status === "cancelled") return "canceled";

  return "pending";
}

async function getToken() {
  const tokenResult = await authClient.token();
  const token = tokenResult.data?.token;

  if (!token) {
    throw new Error("Authentication token not found. Please login again.");
  }

  return token;
}

async function readResponse(response: Response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

function getErrorMessage(data: Record<string, unknown>) {
  return (
    (typeof data.message === "string" && data.message) ||
    (typeof data.error === "string" && data.error) ||
    "Something went wrong. Please try again."
  );
}

function getStatusLabel(status?: string) {
  const normalized = normalizeStatus(status);

  const labels: Record<DonationStatus, string> = {
    pending: "Pending",
    inprogress: "In Progress",
    done: "Done",
    canceled: "Cancelled",
  };

  return labels[normalized];
}

function getStatusClass(status?: string) {
  switch (normalizeStatus(status)) {
    case "done":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";

    case "inprogress":
      return "border-blue-500/30 bg-blue-500/10 text-blue-400";

    case "canceled":
      return "border-gray-500/30 bg-gray-500/10 text-gray-400";

    default:
      return "border-amber-500/30 bg-amber-500/10 text-amber-400";
  }
}

function formatDate(date?: string) {
  if (!date) return "Not specified";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getRequesterName(request: DonationRequest) {
  return (
    request.requesterName ||
    request.requester?.name ||
    request.user?.name ||
    "Not specified"
  );
}

function getRequesterEmail(request: DonationRequest) {
  return (
    request.requesterEmail ||
    request.requester?.email ||
    request.user?.email ||
    request.email ||
    "Not available"
  );
}

function getRequesterPhone(request: DonationRequest) {
  return (
    request.requesterPhone ||
    request.requester?.phone ||
    request.requester?.phoneNumber ||
    request.user?.phone ||
    request.user?.phoneNumber ||
    "Not available"
  );
}

function extractRequests(
  result: Record<string, unknown>
): DonationRequest[] {
  const data = result.data;

  let requests: DonationRequest[] = [];

  if (Array.isArray(data)) {
    requests = data as DonationRequest[];
  } else {
    const nested =
      data && typeof data === "object"
        ? (data as Record<string, unknown>)
        : result;

    if (Array.isArray(nested.requests)) {
      requests = nested.requests as DonationRequest[];
    } else if (Array.isArray(nested.donationRequests)) {
      requests = nested.donationRequests as DonationRequest[];
    } else if (Array.isArray(nested.data)) {
      requests = nested.data as DonationRequest[];
    } else if (Array.isArray(result.requests)) {
      requests = result.requests as DonationRequest[];
    }
  }

  return requests.map((request) => ({
    ...request,
    status: normalizeStatus(request.status),
  }));
}

function extractPagination(
  result: Record<string, unknown>
): Partial<Pagination> {
  const data =
    result.data && typeof result.data === "object"
      ? (result.data as Record<string, unknown>)
      : result;

  const pagination =
    (data.pagination as Record<string, unknown> | undefined) ||
    (result.pagination as Record<string, unknown> | undefined) ||
    {};

  return {
    total: Number(pagination.total),
    page: Number(pagination.page),
    limit: Number(pagination.limit),
    totalPages: Number(pagination.totalPages),
  };
}

export default function VolunteerAllBloodDonationRequestPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [pagination, setPagination] =
    useState<Pagination>(initialPagination);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bloodGroupFilter, setBloodGroupFilter] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedRequest, setSelectedRequest] =
    useState<DonationRequest | null>(null);

  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);

  const fetchRequests = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const token = await getToken();

        const params = new URLSearchParams({
          page: String(page),
          limit: String(pagination.limit),
        });

        if (search.trim()) params.set("search", search.trim());
        if (statusFilter) params.set("status", statusFilter);
        if (bloodGroupFilter) params.set("bloodGroup", bloodGroupFilter);

        const response = await fetch(
          `${API_URL}/api/volunteer/donation-requests?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }
        );

        const result = await readResponse(response);

        if (!response.ok) {
          throw new Error(
            getErrorMessage(result as Record<string, unknown>)
          );
        }

        const resultObject = result as Record<string, unknown>;
        const requestList = extractRequests(resultObject);
        const paginationData = extractPagination(resultObject);

        const total = Number.isFinite(paginationData.total)
          ? Number(paginationData.total)
          : requestList.length;

        const limit =
          Number.isFinite(paginationData.limit) &&
          Number(paginationData.limit) > 0
            ? Number(paginationData.limit)
            : pagination.limit;

        const totalPages =
          Number.isFinite(paginationData.totalPages) &&
          Number(paginationData.totalPages) > 0
            ? Number(paginationData.totalPages)
            : Math.max(1, Math.ceil(total / limit));

        setRequests(requestList);

        setPagination({
          total,
          page:
            Number.isFinite(paginationData.page) &&
            Number(paginationData.page) > 0
              ? Number(paginationData.page)
              : page,
          limit,
          totalPages,
        });
      } catch (error) {
        console.error("Volunteer donation requests error:", error);

        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load donation requests."
        );

        setRequests([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, pagination.limit, search, statusFilter, bloodGroupFilter]
  );

  useEffect(() => {
    const timer = setTimeout(() => fetchRequests(), 300);
    return () => clearTimeout(timer);
  }, [fetchRequests]);

  const handleStatusChange = async (
    request: DonationRequest,
    newStatus: DonationStatus
  ) => {
    if (!request._id || normalizeStatus(request.status) === newStatus) return;

    const currentStatus = normalizeStatus(request.status);

    // Volunteer can only move Pending -> In Progress -> Done.
    const isValidTransition =
      (currentStatus === "pending" && newStatus === "inprogress") ||
      (currentStatus === "inprogress" && newStatus === "done");

    if (!isValidTransition) {
      toast.error("This status change is not allowed.");
      return;
    }

    try {
      setUpdatingStatus(request._id);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/volunteer/donation-requests/${request._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(result as Record<string, unknown>)
        );
      }

      toast.success("Donation request status updated successfully.");

      setRequests((previous) =>
        previous.map((item) =>
          item._id === request._id
            ? { ...item, status: newStatus }
            : item
        )
      );

      setSelectedRequest((previous) =>
        previous?._id === request._id
          ? { ...previous, status: newStatus }
          : previous
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update status."
      );
    } finally {
      setUpdatingStatus(null);
    }
  };

  const locationText = (request: DonationRequest) =>
    [
      request.recipientUpazila || request.upazila,
      request.recipientDistrict || request.district,
    ]
      .filter(Boolean)
      .join(", ") || "Not specified";

  const recipientText = (request: DonationRequest) =>
    request.recipientName || "Unknown recipient";

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-rose-100/25 hover:border-white/20 focus:border-rose-400/50 focus:bg-rose-500/[0.04] focus:ring-2 focus:ring-rose-500/10";

  return (
    <div className="min-h-screen space-y-6 pb-10 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-rose-400">
            <Droplet size={16} />
            Volunteer Dashboard
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            All Donation Requests
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            View, monitor and update donation request statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchRequests(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium transition hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-2xl border border-rose-500/15 bg-linear-to-br from-rose-500/10 to-transparent p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-rose-500/15 p-3 text-rose-400">
            <Droplet size={23} />
          </div>

          <div>
            <p className="text-sm text-gray-400">Total Donation Requests</p>
            <p className="text-2xl font-bold">
              {pagination.total.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-white/10 bg-white/3 p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
          <Filter size={17} className="text-rose-400" />
          Search & Filter
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search recipient, district..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="">All Statuses</option>

            {["pending", "inprogress", "done", "canceled"].map((status) => (
              <option key={status} value={status}>
                {getStatusLabel(status)}
              </option>
            ))}
          </select>

          <select
            value={bloodGroupFilter}
            onChange={(event) => {
              setBloodGroupFilter(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="">All Blood Groups</option>

            {bloodGroups.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Request List */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/3">
        <div className="flex flex-col justify-between gap-2 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-center">
          <h2 className="font-semibold">Donation Requests</h2>

          <p className="text-xs text-gray-500">
            Showing {requests.length} of {pagination.total} requests
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-gray-400">
            <Loader2 size={20} className="animate-spin text-rose-400" />
            Loading donation requests...
          </div>
        ) : requests.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-3 rounded-full bg-white/5 p-4 text-gray-500">
              <AlertCircle size={28} />
            </div>

            <h3 className="font-semibold">No donation requests found</h3>

            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or filter options.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/3 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Recipient</th>
                    <th className="px-5 py-4">Location</th>
                    <th className="px-5 py-4">Blood</th>
                    <th className="px-5 py-4">Donation Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Change Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {requests.map((request) => (
                    <tr
                      key={request._id}
                      className="transition hover:bg-white/2.5"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-white">
                          {recipientText(request)}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {request.requesterName || "Donor"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-gray-400">
                        {locationText(request)}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-lg bg-rose-500/10 px-3 py-1.5 font-bold text-rose-400">
                          {request.bloodGroup || "N/A"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-400">
                        <p>{formatDate(request.donationDate)}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {request.donationTime || ""}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${getStatusClass(request.status)}`}
                        >
                          {getStatusLabel(request.status)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={normalizeStatus(request.status)}
                          disabled={
                            updatingStatus === request._id ||
                            normalizeStatus(request.status) === "done" ||
                            normalizeStatus(request.status) === "canceled"
                          }
                          onChange={(event) =>
                            handleStatusChange(
                              request,
                              event.target.value as DonationStatus
                            )
                          }
                          className="max-w-36 rounded-lg border border-white/10 bg-[#21151b] px-2 py-2 text-xs text-white outline-none focus:border-rose-500 disabled:opacity-50"
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {getStatusLabel(status)}
                            </option>
                          ))}
                        </select>

                        {updatingStatus === request._id && (
                          <Loader2
                            size={13}
                            className="ml-2 inline animate-spin text-rose-400"
                          />
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            title="View details"
                            onClick={() => setSelectedRequest(request)}
                            className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-400"
                          >
                            <Eye size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="grid gap-3 p-4 lg:hidden">
              {requests.map((request) => (
                <div
                  key={request._id}
                  className="rounded-xl border border-white/10 bg-[#21151b]/60 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">
                        {recipientText(request)}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        Donor: {request.requesterName || "Not specified"}
                      </p>
                    </div>

                    <span className="rounded-lg bg-rose-500/10 px-3 py-1.5 font-bold text-rose-400">
                      {request.bloodGroup || "N/A"}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-gray-400 sm:grid-cols-2">
                    <p className="flex items-center gap-2">
                      <MapPin size={15} className="shrink-0 text-rose-400" />
                      {locationText(request)}
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays size={15} className="shrink-0 text-rose-400" />
                      {formatDate(request.donationDate)}
                    </p>

                    <p className="flex items-center gap-2">
                      <Clock size={15} className="shrink-0 text-rose-400" />
                      {request.donationTime || "Time not specified"}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${getStatusClass(request.status)}`}
                    >
                      {getStatusLabel(request.status)}
                    </span>

                    <select
                      value={normalizeStatus(request.status)}
                      disabled={
                        updatingStatus === request._id ||
                        normalizeStatus(request.status) === "done" ||
                        normalizeStatus(request.status) === "canceled"
                      }
                      onChange={(event) =>
                        handleStatusChange(
                          request,
                          event.target.value as DonationStatus
                        )
                      }
                      className="max-w-36 rounded-lg border border-white/10 bg-[#21151b] px-2 py-2 text-xs text-white outline-none focus:border-rose-500 disabled:opacity-50"
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {getStatusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedRequest(request)}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 py-2 text-xs text-gray-300 transition hover:bg-white/5"
                  >
                    <Eye size={14} />
                    View Details
                  </button>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 px-5 py-4 sm:flex-row">
              <p className="text-xs text-gray-500">
                Page {page} of {pagination.totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                  className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="min-w-10 text-center text-sm">{page}</span>

                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                  className="rounded-lg border border-white/10 p-2 text-gray-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* View Details Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-md sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRequest(null);
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-rose-500/20 bg-[#160e17] shadow-2xl shadow-black/50">
            <div className="sticky top-0 z-10 border-b border-white/10 bg-[#1b101c]/95 px-5 py-5 backdrop-blur-xl sm:px-7">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
                    <Droplet size={23} />
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-white sm:text-xl">
                      Donation Request Details
                    </h2>

                    <p className="mt-1 text-xs text-rose-100/40">
                      Complete information about this request
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-rose-100/60 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-white"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/15 bg-linear-to-r from-rose-500/10 to-transparent p-4">
                <div>
                  <p className="text-xs text-rose-100/40">
                    Blood Group Required
                  </p>

                  <div className="mt-1 flex items-center gap-2">
                    <Droplet size={19} className="text-rose-400" />
                    <span className="text-xl font-bold text-rose-300">
                      {selectedRequest.bloodGroup || "N/A"}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <p className="mb-2 text-xs text-rose-100/40">
                    Current Status
                  </p>

                  <span
                    className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusClass(selectedRequest.status)}`}
                  >
                    {getStatusLabel(selectedRequest.status)}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-6 p-5 sm:p-7">
              {/* Recipient Information */}
              <div>
                <SectionHeading
                  icon={<User size={17} />}
                  title="Recipient Information"
                  description="Complete information about the patient who needs blood."
                />

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <DetailItem
                    icon={<User size={16} />}
                    label="Recipient Name"
                    value={recipientText(selectedRequest)}
                  />

                  <DetailItem
                    icon={<Droplet size={16} />}
                    label="Required Blood Group"
                    value={selectedRequest.bloodGroup || "Not specified"}
                  />

                  <DetailItem
                    icon={<Phone size={16} />}
                    label="Patient Contact Number"
                    value={
                      selectedRequest.contactNumber ||
                      selectedRequest.phone ||
                      "Not specified"
                    }
                  />

                  <DetailItem
                    icon={<MapPin size={16} />}
                    label="District & Upazila"
                    value={locationText(selectedRequest)}
                  />

                  <DetailItem
                    icon={<Building2 size={16} />}
                    label="Hospital Name"
                    value={selectedRequest.hospitalName || "Not specified"}
                  />

                  <div className="sm:col-span-2">
                    <DetailItem
                      icon={<MapPin size={16} />}
                      label="Full Address"
                      value={selectedRequest.fullAddress || "Not specified"}
                    />
                  </div>

                  <DetailItem
                    icon={<CalendarDays size={16} />}
                    label="Donation Date"
                    value={formatDate(selectedRequest.donationDate)}
                  />

                  <DetailItem
                    icon={<Clock size={16} />}
                    label="Donation Time"
                    value={selectedRequest.donationTime || "Not specified"}
                  />

                  <div className="sm:col-span-2">
                    <DetailItem
                      icon={<AlertCircle size={16} />}
                      label="Additional Message"
                      value={
                        selectedRequest.message ||
                        selectedRequest.requestMessage ||
                        "No additional message"
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-rose-500/15" />

              {/* Requester Information */}
              <div>
                <SectionHeading
                  icon={<User size={17} />}
                  title="Requester Information"
                  description="Information about the user who created this donation request."
                />

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <DetailItem
                    icon={<User size={16} />}
                    label="Requester Name"
                    value={getRequesterName(selectedRequest)}
                  />

                  <DetailItem
                    icon={<Phone size={16} />}
                    label="Requester Phone"
                    value={getRequesterPhone(selectedRequest)}
                  />

                  <div className="sm:col-span-2">
                    <DetailItem
                      icon={<Mail size={16} />}
                      label="Requester Email"
                      value={getRequesterEmail(selectedRequest)}
                    />
                  </div>

                  <DetailItem
                    icon={<CalendarDays size={16} />}
                    label="Request Created Date"
                    value={formatDate(selectedRequest.createdAt)}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 flex justify-end border-t border-white/10 bg-[#1b101c]/95 p-5 backdrop-blur-xl sm:px-7">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-rose-100/70 transition hover:bg-white/10 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
        {icon}
      </div>

      <div>
        <h3 className="text-sm font-bold text-white sm:text-base">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-5 text-rose-100/40">
          {description}
        </p>
      </div>
    </div>
  );
}

function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4 transition hover:border-rose-500/20 hover:bg-rose-500/4">
      <div className="mb-2 flex items-center gap-2 text-xs font-medium text-rose-100/45">
        <span className="text-rose-400">{icon}</span>
        {label}
      </div>

      <p className="wrap-break-word text-sm font-semibold leading-6 text-rose-50/90">
        {value}
      </p>
    </div>
  );
}
