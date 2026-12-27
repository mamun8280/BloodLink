
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  Wallet,
  Heart,
  CreditCard,
  History,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  ReceiptText,
  ChevronLeft,
  ChevronRight,
  HandHeart,
  
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const ITEMS_PER_PAGE = 10;

type PaymentStatus = "pending" | "successful" | "failed";

type Funding = {
  _id: string;
  amount: number;
  currency?: string;
  paymentStatus: PaymentStatus;
  createdAt: string;
  stripeSessionId?: string;
  paymentIntentId?: string;
};

type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

type FundingResponse = {
  success?: boolean;
  message?: string;
  data?: unknown;
  pagination?: unknown;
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

const getApiMessage = (
  result: unknown,
  fallback: string
): string => {
  if (isRecord(result) && typeof result.message === "string") {
    return result.message;
  }

  return fallback;
};

const getFundingRecords = (
  result: FundingResponse
): Funding[] => {
  if (Array.isArray(result.data)) {
    return result.data.filter(isFunding);
  }

  if (isRecord(result.data)) {
    if (Array.isArray(result.data.fundings)) {
      return result.data.fundings.filter(isFunding);
    }

    if (Array.isArray(result.data.records)) {
      return result.data.records.filter(isFunding);
    }
  }

  return [];
};

const getPagination = (
  result: FundingResponse,
  recordsLength: number
): Pagination => {
  const pagination = isRecord(result.pagination)
    ? result.pagination
    : {};

  return {
    total:
      typeof pagination.total === "number"
        ? pagination.total
        : recordsLength,
    page:
      typeof pagination.page === "number"
        ? pagination.page
        : 1,
    limit:
      typeof pagination.limit === "number"
        ? pagination.limit
        : ITEMS_PER_PAGE,
    totalPages:
      typeof pagination.totalPages === "number"
        ? pagination.totalPages
        : Math.ceil(recordsLength / ITEMS_PER_PAGE),
  };
};

const getAuthToken = async (): Promise<string> => {
  const tokenResult = await authClient.token();
  const token = tokenResult.data?.token;

  if (!token) {
    throw new Error("Your session has expired. Please login again.");
  }

  return token;
};

const formatAmount = (amount: number): string => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (date: string): string => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getStatusStyle = (status: PaymentStatus): string => {
  if (status === "successful") {
    return "border-emerald-500/20 bg-emerald-500/15 text-emerald-400";
  }

  if (status === "failed") {
    return "border-red-500/20 bg-red-500/15 text-red-400";
  }

  return "border-amber-500/20 bg-amber-500/15 text-amber-400";
};

export default function DonorFundingPage() {
  const [fundings, setFundings] = useState<Funding[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: ITEMS_PER_PAGE,
    totalPages: 0,
  });

  const [amount, setAmount] = useState("500");
  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const numericAmount = Number(amount);

  const successfulFundings = useMemo(
    () =>
      fundings.filter(
        (funding) => funding.paymentStatus === "successful"
      ),
    [fundings]
  );

  const successfulTotal = useMemo(
    () =>
      successfulFundings.reduce(
        (total, funding) => total + funding.amount,
        0
      ),
    [successfulFundings]
  );

  const pendingCount = useMemo(
    () =>
      fundings.filter(
        (funding) => funding.paymentStatus === "pending"
      ).length,
    [fundings]
  );

  /* ----------------------------------
     LOAD DONOR FUNDING HISTORY
  ---------------------------------- */

  const loadFunding = useCallback(async () => {
    const token = await getAuthToken();

    const response = await fetch(
      `${API_URL}/api/funding/my?page=${currentPage}&limit=${ITEMS_PER_PAGE}`,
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
        getApiMessage(result, "Unable to load funding history.")
      );
    }

    if (!isRecord(result)) {
      throw new Error("Invalid funding history response.");
    }

    const responseData = result as FundingResponse;
    const records = getFundingRecords(responseData);

    setFundings(records);
    setPagination(getPagination(responseData, records.length));
  }, [currentPage]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const token = await getAuthToken();

        const response = await fetch(
          `${API_URL}/api/funding/my?page=${currentPage}&limit=${ITEMS_PER_PAGE}`,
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
            getApiMessage(result, "Unable to load funding history.")
          );
        }

        if (!isRecord(result)) {
          throw new Error("Invalid funding history response.");
        }

        const responseData = result as FundingResponse;
        const records = getFundingRecords(responseData);

        if (!active) return;

        setFundings(records);
        setPagination(getPagination(responseData, records.length));
      } catch (error) {
        if (!active) return;

        console.error("Donor funding history error:", error);

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to load funding history."
        );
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
  }, [currentPage]);

  /* ----------------------------------
     REFRESH HISTORY
  ---------------------------------- */

  const handleRefresh = async () => {
    setIsRefreshing(true);

    try {
      await loadFunding();
      toast.success("Funding history refreshed.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to refresh funding history."
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  /* ----------------------------------
     STRIPE CHECKOUT
  ---------------------------------- */

  const handleContribution = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!Number.isInteger(numericAmount)) {
      toast.error("Please enter a valid whole amount.");
      return;
    }

    if (numericAmount < 100 || numericAmount > 100000) {
      toast.error("Amount must be between ৳100 and ৳100,000.");
      return;
    }

    setIsSubmitting(true);

    try {
      const token = await getAuthToken();

      const response = await fetch(
        `${API_URL}/api/funding/checkout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: numericAmount,
          }),
        }
      );

      const result: unknown = await response.json();

      if (
        !response.ok ||
        (isRecord(result) && result.success === false)
      ) {
        throw new Error(
          getApiMessage(result, "Unable to start checkout.")
        );
      }

      if (!isRecord(result) || !isRecord(result.data)) {
        throw new Error("Invalid checkout response.");
      }

      const checkoutUrl = result.data.checkoutUrl;

      if (
        typeof checkoutUrl !== "string" ||
        !checkoutUrl.startsWith("https://")
      ) {
        throw new Error("Stripe checkout URL is unavailable.");
      }

      window.location.assign(checkoutUrl);
    } catch (error) {
      console.error("Funding checkout error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to start payment. Please try again."
      );

      setIsSubmitting(false);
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
              <Heart size={18} className="text-red-400" />
              <span className="text-sm font-medium text-white/80">
                Support BloodLink
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              My <span className="text-red-400">Funding</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-white/50">
              Your contributions help BloodLink maintain and improve
              its blood donation services.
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

        {/* Summary Cards */}
        <section className="mb-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard
            title="My Successful Contributions"
            value={formatAmount(successfulTotal)}
            icon={<Wallet size={23} />}
            color="text-red-400"
            iconBg="bg-red-500/20"
          />

          <SummaryCard
            title="Successful Payments"
            value={successfulFundings.length.toLocaleString("en-BD")}
            icon={<CheckCircle2 size={23} />}
            color="text-emerald-400"
            iconBg="bg-emerald-500/15"
          />

          <SummaryCard
            title="Pending Payments"
            value={pendingCount.toLocaleString("en-BD")}
            icon={<Clock size={23} />}
            color="text-amber-400"
            iconBg="bg-amber-500/15"
          />
        </section>

        {/* Give Fund */}
        <section className="mb-9 overflow-hidden rounded-[28px] border border-white/15 bg-white/6 backdrop-blur-3xl">
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div>
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
                <HandHeart size={29} />
              </div>

              <h2 className="text-2xl font-black sm:text-3xl">
                Make a <span className="text-red-400">Contribution</span>
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-7 text-white/50">
                Your contribution goes directly to the BloodLink
                Organization to support platform operations,
                development, and blood donation services. It is not
                a payment to an individual recipient.
              </p>

              <div className="mt-5 flex items-center gap-2 text-xs text-emerald-400">
                <ShieldCheck size={16} />
                Secure payment powered by Stripe
              </div>
            </div>

            <form
              onSubmit={handleContribution}
              className="rounded-2xl border border-white/10 bg-black/15 p-5 sm:p-6"
            >
              <label
                htmlFor="funding-amount"
                className="mb-3 block text-sm font-semibold text-white/75"
              >
                Contribution Amount (BDT)
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-red-400">
                  ৳
                </span>

                <input
                  id="funding-amount"
                  type="number"
                  min="100"
                  max="100000"
                  step="1"
                  required
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="Enter amount"
                  className="w-full rounded-xl border border-white/10 bg-white/6 py-4 pl-10 pr-4 text-xl font-bold text-white outline-none transition placeholder:text-white/25 focus:border-red-400/60"
                />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[500, 1000, 2000].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAmount(String(value))}
                    className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${
                      amount === String(value)
                        ? "border-red-400/50 bg-red-500/20 text-red-300"
                        : "border-white/10 bg-white/4 text-white/60 hover:bg-white/9"
                    }`}
                  >
                    ৳{value.toLocaleString("en-BD")}
                  </button>
                ))}
              </div>

              <p className="mt-3 text-xs text-white/35">
                Minimum ৳100 · Maximum ৳100,000
              </p>

              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  !Number.isInteger(numericAmount) ||
                  numericAmount < 100 ||
                  numericAmount > 100000
                }
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-red-600 to-rose-600 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:from-red-500 hover:to-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    <CreditCard size={17} />
                    Give Fund
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Funding History */}
        <section className="overflow-hidden rounded-[28px] border border-white/15 bg-white/6 backdrop-blur-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-6 sm:p-7">
            <div>
              <div className="flex items-center gap-3">
                <History size={22} className="text-red-400" />
                <h2 className="text-xl font-extrabold">
                  My Funding History
                </h2>
              </div>

              <p className="mt-2 text-sm text-white/45">
                View your contribution and payment records.
              </p>
            </div>

            <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1.5 text-xs text-white/60">
              {pagination.total.toLocaleString("en-BD")} records
            </span>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <RefreshCw
                size={30}
                className="animate-spin text-red-400"
              />
              <p className="mt-4 text-sm text-white/45">
                Loading your funding history...
              </p>
            </div>
          ) : fundings.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/6 text-white/30">
                <Wallet size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold">
                No Funding History Yet
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-white/40">
                You have not made any contributions yet. Your
                contribution history will appear here.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/3 text-xs uppercase tracking-wider text-white/45">
                      <th className="px-6 py-4 font-semibold">#</th>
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
                          {funding.paymentStatus === "successful" &&
                          funding.stripeSessionId ? (
                            <a
                              href={`/dashboard/funding/receipt?session_id=${encodeURIComponent(
                                funding.stripeSessionId
                              )}`}
                              className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                            >
                              <ReceiptText size={14} />
                              View Receipt
                            </a>
                          ) : (
                            <span className="text-xs text-white/30">
                              No receipt
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="grid gap-3 p-4 md:hidden">
                {fundings.map((funding, index) => (
                  <article
                    key={funding._id}
                    className="rounded-2xl border border-white/10 bg-white/4 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-white/40">
                          Contribution #
                          {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                        </p>

                        <h3 className="mt-2 text-xl font-black">
                          {formatAmount(funding.amount)}
                        </h3>
                      </div>

                      <StatusBadge status={funding.paymentStatus} />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <div>
                        <p className="text-xs text-white/40">Payment Method</p>
                        <p className="mt-1 text-sm text-white/75">
                          Stripe
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-white/40">Date</p>
                        <p className="mt-1 text-sm text-white/70">
                          {formatDate(funding.createdAt)}
                        </p>
                      </div>
                    </div>

                    {funding.paymentStatus === "successful" &&
                      funding.stripeSessionId && (
                        <a
                          href={`/dashboard/funding/receipt?session_id=${encodeURIComponent(
                            funding.stripeSessionId
                          )}`}
                          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                        >
                          <ReceiptText size={16} />
                          View Receipt
                        </a>
                      )}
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
                      setCurrentPage((page) => Math.max(1, page - 1));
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

        {/* Security Note */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/4 p-4">
          <ShieldCheck
            size={19}
            className="mt-0.5 shrink-0 text-emerald-400"
          />
          <p className="text-xs leading-6 text-white/45">
            Your payment information is processed securely through
            Stripe. Only payments verified as successful by the
            payment webhook are counted as completed contributions
            and eligible for a receipt.
          </p>
        </div>
      </div>
    </main>
  );
}

/* ----------------------------------
   REUSABLE COMPONENTS
---------------------------------- */

function SummaryCard({
  title,
  value,
  icon,
  color,
  iconBg,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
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
