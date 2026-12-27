
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  Wallet,
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  CreditCard,
  ReceiptText,
  CalendarDays,
  Hash,
  Mail,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ITEMS_PER_PAGE = 10;

type PaymentStatus = "pending" | "successful" | "failed";

type Funding = {
  _id: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  amount: number;
  currency?: string;
  paymentStatus: PaymentStatus;
  stripeSessionId?: string;
  paymentIntentId?: string;
  createdAt: string;
  updatedAt?: string;
};

type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

type FetchFundingResult = {
  records: Funding[];
  pagination: Pagination;
};

type FundingStats = {
  totalFunding: number;
  successfulCount: number;
  pendingCount: number;
  failedCount: number;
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

const isFunding = (value: unknown): value is Funding => {
  if (!isRecord(value)) return false;

  return (
    typeof value._id === "string" &&
    typeof value.amount === "number" &&
    typeof value.createdAt === "string" &&
    (
      value.paymentStatus === "pending" ||
      value.paymentStatus === "successful" ||
      value.paymentStatus === "failed"
    )
  );
};

const getMessage = (result: unknown, fallback: string) => {
  if (isRecord(result) && typeof result.message === "string") {
    return result.message;
  }

  return fallback;
};

const formatAmount = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getStatusStyle = (status: PaymentStatus) => {
  if (status === "successful") {
    return "border-emerald-500/20 bg-emerald-500/15 text-emerald-400";
  }

  if (status === "failed") {
    return "border-red-500/20 bg-red-500/15 text-red-400";
  }

  return "border-amber-500/20 bg-amber-500/15 text-amber-400";
};

/* ----------------------------------
   API HELPERS
---------------------------------- */

const getAuthToken = async (): Promise<string> => {
  const tokenResult = await authClient.token();
  const token = tokenResult.data?.token;

  if (!token) {
    throw new Error("Authentication required. Please login again.");
  }

  return token;
};

const fetchFundingRecords = async (
  token: string,
  currentPage: number,
  search: string,
  status: string
): Promise<FetchFundingResult> => {
  const params = new URLSearchParams({
    page: String(currentPage),
    limit: String(ITEMS_PER_PAGE),
    status,
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  const response = await fetch(
    `${API_URL}/api/admin/funding?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  const result: unknown = await response.json();

  if (
    !response.ok ||
    (isRecord(result) && result.success === false)
  ) {
    throw new Error(
      getMessage(result, "Unable to load funding records.")
    );
  }

  if (!isRecord(result)) {
    throw new Error("Invalid funding records response.");
  }

  const records = Array.isArray(result.data)
    ? result.data.filter(isFunding)
    : [];

  const pageInfo = isRecord(result.pagination)
    ? result.pagination
    : {};

  return {
    records,
    pagination: {
      total:
        typeof pageInfo.total === "number"
          ? pageInfo.total
          : records.length,
      page:
        typeof pageInfo.page === "number"
          ? pageInfo.page
          : currentPage,
      limit:
        typeof pageInfo.limit === "number"
          ? pageInfo.limit
          : ITEMS_PER_PAGE,
      totalPages:
        typeof pageInfo.totalPages === "number"
          ? pageInfo.totalPages
          : Math.ceil(records.length / ITEMS_PER_PAGE),
    },
  };
};

const fetchFundingStats = async (
  token: string
): Promise<FundingStats> => {
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const [
    summaryResponse,
    successfulResponse,
    pendingResponse,
    failedResponse,
  ] = await Promise.all([
    fetch(`${API_URL}/api/funding/summary`, {
      cache: "no-store",
    }),
    fetch(
      `${API_URL}/api/admin/funding?status=successful&page=1&limit=1`,
      { headers, cache: "no-store" }
    ),
    fetch(
      `${API_URL}/api/admin/funding?status=pending&page=1&limit=1`,
      { headers, cache: "no-store" }
    ),
    fetch(
      `${API_URL}/api/admin/funding?status=failed&page=1&limit=1`,
      { headers, cache: "no-store" }
    ),
  ]);

  const [summary, successful, pending, failed] =
    await Promise.all([
      summaryResponse.json() as Promise<unknown>,
      successfulResponse.json() as Promise<unknown>,
      pendingResponse.json() as Promise<unknown>,
      failedResponse.json() as Promise<unknown>,
    ]);

  if (!summaryResponse.ok || !isRecord(summary)) {
    throw new Error(
      getMessage(summary, "Unable to load funding summary.")
    );
  }

  const summaryData = isRecord(summary.data)
    ? summary.data
    : {};

  const readCount = (
    response: Response,
    result: unknown
  ): number => {
    if (!response.ok || !isRecord(result)) return 0;

    const pageData = isRecord(result.pagination)
      ? result.pagination
      : {};

    return typeof pageData.total === "number"
      ? pageData.total
      : 0;
  };

  return {
    totalFunding:
      typeof summaryData.totalFunding === "number"
        ? summaryData.totalFunding
        : 0,
    successfulCount: readCount(successfulResponse, successful),
    pendingCount: readCount(pendingResponse, pending),
    failedCount: readCount(failedResponse, failed),
  };
};

/* ----------------------------------
   ADMIN FUNDING PAGE
---------------------------------- */

export default function AdminFundingPage() {
  const [fundings, setFundings] = useState<Funding[]>([]);
  const [selectedFunding, setSelectedFunding] =
    useState<Funding | null>(null);

  const [totalFunding, setTotalFunding] = useState(0);
  const [successfulCount, setSuccessfulCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [failedCount, setFailedCount] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: ITEMS_PER_PAGE,
    totalPages: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);

  /* ----------------------------------
     LOAD FUNDING RECORDS
  ---------------------------------- */

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const token = await getAuthToken();

        const result = await fetchFundingRecords(
          token,
          currentPage,
          search,
          status
        );

        if (!active) return;

        setFundings(result.records);
        setPagination(result.pagination);
      } catch (error) {
        if (!active) return;

        console.error("Admin funding records error:", error);

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to load funding records."
        );

        setFundings([]);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [currentPage, search, status]);

  /* ----------------------------------
     LOAD STATISTICS
  ---------------------------------- */

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const token = await getAuthToken();
        const stats = await fetchFundingStats(token);

        if (!active) return;

        setTotalFunding(stats.totalFunding);
        setSuccessfulCount(stats.successfulCount);
        setPendingCount(stats.pendingCount);
        setFailedCount(stats.failedCount);
      } catch (error) {
        if (!active) return;

        console.error("Admin funding stats error:", error);

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to load funding statistics."
        );
      } finally {
        if (active) {
          setStatsLoading(false);
        }
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  /* ----------------------------------
     SEARCH & FILTER
  ---------------------------------- */

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCurrentPage(1);
    setSearch(searchInput.trim());
    setIsLoading(true);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setCurrentPage(1);
    setIsLoading(true);
  };

  /* ----------------------------------
     REFRESH
  ---------------------------------- */

  const handleRefresh = async () => {
    setIsRefreshing(true);

    try {
      const token = await getAuthToken();

      const [records, stats] = await Promise.all([
        fetchFundingRecords(token, currentPage, search, status),
        fetchFundingStats(token),
      ]);

      setFundings(records.records);
      setPagination(records.pagination);

      setTotalFunding(stats.totalFunding);
      setSuccessfulCount(stats.successfulCount);
      setPendingCount(stats.pendingCount);
      setFailedCount(stats.failedCount);

      toast.success("Funding information refreshed.");
    } catch (error) {
      console.error("Funding refresh error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Refresh failed."
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  /* ----------------------------------
     PAGINATION
  ---------------------------------- */

  const totalPages = Math.max(1, pagination.totalPages);

  const startItem =
    pagination.total === 0
      ? 0
      : (currentPage - 1) * ITEMS_PER_PAGE + 1;

  const endItem = Math.min(
    currentPage * ITEMS_PER_PAGE,
    pagination.total
  );

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#160910] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_15%_20%,rgba(225,29,72,0.35),transparent_40%),radial-gradient(ellipse_at_85%_75%,rgba(190,18,60,0.3),transparent_40%),linear-gradient(135deg,#160910,#3b1020_50%,#190b13)]" />

      <div className="absolute -left-32 top-10 -z-10 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />
      <div className="absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-red-500/20 blur-[120px]" />

      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <section className="mb-9 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-4 inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.07] px-5 py-3 backdrop-blur-xl">
              <Wallet size={18} className="text-red-400" />
              <span className="text-sm font-medium text-white/80">
                Funding Management
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Funding <span className="text-red-400">Overview</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-white/50">
              Monitor BloodLink contributions and review payment records.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isRefreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </section>

        {/* Statistics */}
        <section className="mb-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Successful Funding"
            value={statsLoading ? "—" : formatAmount(totalFunding)}
            icon={<Wallet size={23} />}
            color="text-red-400"
            iconBg="bg-red-500/20"
          />

          <StatCard
            title="Successful Payments"
            value={
              statsLoading
                ? "—"
                : successfulCount.toLocaleString("en-BD")
            }
            icon={<CheckCircle2 size={23} />}
            color="text-emerald-400"
            iconBg="bg-emerald-500/15"
          />

          <StatCard
            title="Pending Payments"
            value={
              statsLoading
                ? "—"
                : pendingCount.toLocaleString("en-BD")
            }
            icon={<Clock size={23} />}
            color="text-amber-400"
            iconBg="bg-amber-500/15"
          />

          <StatCard
            title="Failed Payments"
            value={
              statsLoading
                ? "—"
                : failedCount.toLocaleString("en-BD")
            }
            icon={<XCircle size={23} />}
            color="text-rose-400"
            iconBg="bg-rose-500/15"
          />
        </section>

        {/* Funding Records */}
        <section className="overflow-hidden rounded-[28px] border border-white/15 bg-white/6 backdrop-blur-3xl">
          <div className="border-b border-white/10 p-6 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <Users size={22} className="text-red-400" />
                  <h2 className="text-xl font-extrabold">
                    All Funding Records
                  </h2>
                </div>

                <p className="mt-2 text-sm text-white/45">
                  Review contributions and payment statuses.
                </p>
              </div>

              <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1.5 text-xs text-white/60">
                {pagination.total.toLocaleString("en-BD")} records
              </span>
            </div>

            <div className="flex flex-col gap-3 md:flex-row">
              <form
                onSubmit={handleSearch}
                className="flex flex-1 gap-2"
              >
                <div className="relative flex-1">
                  <Search
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                  />

                  <input
                    type="search"
                    value={searchInput}
                    onChange={(event) =>
                      setSearchInput(event.target.value)
                    }
                    placeholder="Search donor name, email or transaction ID..."
                    className="w-full rounded-xl border border-white/10 bg-white/6 py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-red-400/60"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-red-600 px-5 py-3 text-sm font-bold transition hover:bg-red-500"
                >
                  Search
                </button>
              </form>

              <select
                value={status}
                onChange={(event) =>
                  handleStatusChange(event.target.value)
                }
                className="rounded-xl border border-white/10 bg-[#2a111d] px-4 py-3 text-sm text-white outline-none focus:border-red-400/60"
                aria-label="Filter payment status"
              >
                <option value="all">All Payments</option>
                <option value="successful">Successful</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <RefreshCw
                size={30}
                className="animate-spin text-red-400"
              />
              <p className="mt-4 text-sm text-white/45">
                Loading funding records...
              </p>
            </div>
          ) : fundings.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <Wallet size={36} className="text-white/25" />
              <h3 className="mt-4 text-lg font-bold">
                No Funding Records Found
              </h3>
              <p className="mt-2 text-sm text-white/40">
                No records match your current search or filter.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto xl:block">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/3 text-xs uppercase tracking-wider text-white/45">
                      <th className="px-6 py-4 font-semibold">#</th>
                      <th className="px-6 py-4 font-semibold">Funder</th>
                      <th className="px-6 py-4 font-semibold">Amount</th>
                      <th className="px-6 py-4 font-semibold">Date</th>
                      <th className="px-6 py-4 font-semibold">Method</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {fundings.map((funding, index) => (
                      <tr
                        key={funding._id}
                        className="border-b border-white/6 transition hover:bg-white/4"
                      >
                        <td className="px-6 py-5 text-sm text-white/40">
                          {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                        </td>

                        <td className="px-6 py-5">
                          <p className="font-semibold">
                            {funding.userName || "Unknown"}
                          </p>
                          <p className="mt-1 text-xs text-white/40">
                            {funding.userEmail || "No email"}
                          </p>
                        </td>

                        <td className="px-6 py-5 font-bold">
                          {formatAmount(funding.amount)}
                        </td>

                        <td className="px-6 py-5 text-sm text-white/55">
                          {formatDate(funding.createdAt)}
                        </td>

                        <td className="px-6 py-5 text-sm text-white/60">
                          Stripe
                        </td>

                        <td className="px-6 py-5">
                          <StatusBadge status={funding.paymentStatus} />
                        </td>

                        <td className="px-6 py-5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedFunding(funding)
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
                          >
                            <Eye size={14} />
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Tablet and Mobile Cards */}
              <div className="grid gap-3 p-4 xl:hidden">
                {fundings.map((funding, index) => (
                  <article
                    key={funding._id}
                    className="rounded-2xl border border-white/10 bg-white/4 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-white/40">
                          Transaction #
                          {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                        </p>

                        <h3 className="mt-2 font-bold">
                          {funding.userName || "Unknown"}
                        </h3>

                        <p className="mt-1 break-all text-xs text-white/40">
                          {funding.userEmail || "No email"}
                        </p>
                      </div>

                      <StatusBadge status={funding.paymentStatus} />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <div>
                        <p className="text-xs text-white/40">Amount</p>
                        <p className="mt-1 text-lg font-black">
                          {formatAmount(funding.amount)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-white/40">Date</p>
                        <p className="mt-1 text-sm text-white/70">
                          {formatDate(funding.createdAt)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setSelectedFunding(funding)
                      }
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex flex-col gap-4 border-t border-white/10 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-center text-sm text-white/45 sm:text-left">
                  Showing{" "}
                  <span className="font-semibold text-white">
                    {startItem}-{endItem}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-white">
                    {pagination.total}
                  </span>{" "}
                  records
                </p>

                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage((page) =>
                        Math.max(1, page - 1)
                      );
                      setIsLoading(true);
                    }}
                    disabled={currentPage <= 1}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/6 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <span className="min-w-16 text-center text-sm font-semibold text-white/80">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage((page) =>
                        Math.min(totalPages, page + 1)
                      );
                      setIsLoading(true);
                    }}
                    disabled={currentPage >= totalPages}
                    className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/6 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Funding Details Modal */}
      {selectedFunding && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedFunding(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="funding-details-title"
            className="my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-white/15 bg-[#24101b] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 p-6">
              <div>
                <div className="flex items-center gap-2 text-red-400">
                  <ReceiptText size={19} />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Transaction Information
                  </span>
                </div>

                <h2
                  id="funding-details-title"
                  className="mt-2 text-xl font-extrabold"
                >
                  Funding Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedFunding(null)}
                aria-label="Close details"
                className="rounded-xl border border-white/10 bg-white/6 p-2 text-white/70 transition hover:bg-white/10"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="rounded-2xl border border-red-400/20 bg-red-500/10 p-5">
                <p className="text-sm text-white/50">
                  Contribution Amount
                </p>

                <p className="mt-2 text-3xl font-black text-white">
                  {formatAmount(selectedFunding.amount)}
                </p>

                <div className="mt-3">
                  <StatusBadge status={selectedFunding.paymentStatus} />
                </div>
              </div>

              <DetailRow
                icon={<User size={17} />}
                label="Funder Name"
                value={selectedFunding.userName || "Unknown"}
              />

              <DetailRow
                icon={<Mail size={17} />}
                label="Email Address"
                value={selectedFunding.userEmail || "Not available"}
              />

              <DetailRow
                icon={<CreditCard size={17} />}
                label="Payment Method"
                value="Stripe"
              />

              <DetailRow
                icon={<CalendarDays size={17} />}
                label="Created Date"
                value={formatDate(selectedFunding.createdAt)}
              />

              <DetailRow
                icon={<Hash size={17} />}
                label="Funding Record ID"
                value={selectedFunding._id}
              />

              <DetailRow
                icon={<Hash size={17} />}
                label="Stripe Session ID"
                value={
                  selectedFunding.stripeSessionId || "Not available"
                }
              />

              <DetailRow
                icon={<Hash size={17} />}
                label="Payment Intent ID"
                value={
                  selectedFunding.paymentIntentId || "Not available"
                }
              />

              {selectedFunding.updatedAt && (
                <DetailRow
                  icon={<CalendarDays size={17} />}
                  label="Last Updated"
                  value={formatDate(selectedFunding.updatedAt)}
                />
              )}

              <p className="border-t border-white/10 pt-4 text-xs leading-6 text-white/40">
                Payment status is updated by the verified Stripe webhook.
                Admins can review records but cannot manually mark a payment
                as successful.
              </p>
            </div>

            <div className="border-t border-white/10 p-5">
              <button
                type="button"
                onClick={() => setSelectedFunding(null)}
                className="w-full rounded-xl border border-white/15 bg-white/6 px-4 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

/* ----------------------------------
   REUSABLE COMPONENTS
---------------------------------- */

function StatCard({
  title,
  value,
  icon,
  color,
  iconBg,
}: {
  title: string;
  value: string;
  icon: ReactNode;
  color: string;
  iconBg: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/6 p-6 backdrop-blur-xl">
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${iconBg} ${color}`}
      >
        {icon}
      </div>

      <p className="text-sm text-white/50">{title}</p>

      <h2 className="mt-2 text-2xl font-black sm:text-3xl">
        {value}
      </h2>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: PaymentStatus;
}) {
  const Icon =
    status === "successful"
      ? CheckCircle2
      : status === "failed"
        ? XCircle
        : Clock;

  const label =
    status === "successful"
      ? "Successful"
      : status === "failed"
        ? "Failed"
        : "Pending";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${getStatusStyle(status)}`}
    >
      <Icon size={13} />
      {label}
    </span>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-red-300">{icon}</div>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-white/40">{label}</p>

        <p className="mt-1 break-all text-sm font-medium text-white/85">
          {value}
        </p>
      </div>
    </div>
  );
}
