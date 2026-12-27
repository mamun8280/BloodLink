
"use client";

import Image from "next/image";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  MapPin,
  Phone,
  Droplet,
  Users,
  Heart,
  Loader2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  UserRound,
  X,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const BLOOD_GROUPS = [
  "A+", "A-", "B+", "B-",
  "AB+", "AB-", "O+", "O-",
];

type Donor = {
  _id: string;
  name: string;
  image: string;
  phone: string;
  bloodGroup: string;
  district: string;
  upazila: string;
};

type Pagination = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

type DonorResponse = {
  success: boolean;
  message: string;
  data: Donor[];
  pagination: Pagination;
};

type Filters = {
  bloodGroup: string;
  district: string;
  upazila: string;
  search: string;
};

const initialFilters: Filters = {
  bloodGroup: "",
  district: "",
  upazila: "",
  search: "",
};

function SearchDonorsContent() {
  const searchParams = useSearchParams();

  const initialBloodGroup =
    searchParams.get("bloodGroup")?.toUpperCase() || "";

  const validBloodGroup = BLOOD_GROUPS.includes(initialBloodGroup)
    ? initialBloodGroup
    : "";

  const initialSearchFilters: Filters = {
    ...initialFilters,
    bloodGroup: validBloodGroup,
  };

  const [filters, setFilters] = useState<Filters>(
    initialSearchFilters
  );

  const [appliedFilters, setAppliedFilters] = useState<Filters>(
    initialSearchFilters
  );

  const [donors, setDonors] = useState<Donor[]>([]);

  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 0,
  });

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH DONORS
  const fetchDonors = useCallback(
    async (signal: AbortSignal) => {
      try {
        const params = new URLSearchParams();

        if (appliedFilters.bloodGroup) {
          params.set("bloodGroup", appliedFilters.bloodGroup);
        }

        if (appliedFilters.district.trim()) {
          params.set("district", appliedFilters.district.trim());
        }

        if (appliedFilters.upazila.trim()) {
          params.set("upazila", appliedFilters.upazila.trim());
        }

        if (appliedFilters.search.trim()) {
          params.set("search", appliedFilters.search.trim());
        }

        params.set("page", String(page));
        params.set("limit", "12");

        const response = await fetch(
          `${API_URL}/api/public/donors?${params.toString()}`,
          {
            method: "GET",
            signal,
            cache: "no-store",
          }
        );

        const result: DonorResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load donors."
          );
        }

        if (signal.aborted) return;

        setDonors(result.data || []);

        setPagination(
          result.pagination || {
            total: 0,
            page: 1,
            limit: 12,
            totalPages: 0,
          }
        );

        setError("");
      } catch (err) {
        if (
          signal.aborted ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }

        setDonors([]);

        setPagination({
          total: 0,
          page: 1,
          limit: 12,
          totalPages: 0,
        });

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
        );
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [appliedFilters, page]
  );

  // FETCH EFFECT
  useEffect(() => {
    const controller = new AbortController();

    // State updates happen after the fetch request resolves.
    // The rule incorrectly flags this async function call.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchDonors(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchDonors]);

  // SEARCH
  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setPage(1);
    setAppliedFilters({ ...filters });
  };

  // RESET
  const handleReset = () => {
    setLoading(true);
    setError("");
    setFilters({ ...initialFilters });
    setAppliedFilters({ ...initialFilters });
    setPage(1);
  };

  // RETRY
  const handleRetry = () => {
    setLoading(true);
    setError("");
    setAppliedFilters({ ...appliedFilters });
  };

  const hasActiveFilters = Object.values(appliedFilters).some(
    (value) => value.trim() !== ""
  );

  return (
    <main className="min-h-screen bg-[#160910] pb-20 text-white">

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#32101f] via-[#200d18] to-[#160910] px-4 pb-14 pt-32 sm:pt-36">
        <div className="pointer-events-none absolute -left-28 top-10 h-72 w-72 rounded-full bg-rose-600/15 blur-[100px]" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-red-500/10 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-400/20 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-300">
              <Heart size={16} className="fill-rose-500 text-rose-500" />
              Find Blood Donors
            </div>

            <h1 className="text-3xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Find a Donor,
              <span className="mt-2 block bg-gradient-to-r from-rose-400 to-red-500 bg-clip-text text-transparent">
                Save a Life
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-300 sm:text-base">
              Search for blood donors near you. Find the right blood
              group, connect directly, and help save a precious life.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-sm text-gray-300">
              <div className="flex items-center gap-2">
                <Users size={17} className="text-rose-400" />
                Registered Donors
              </div>
              <div className="flex items-center gap-2">
                <Droplet size={17} className="text-rose-400" />
                All Blood Groups
              </div>
              <div className="flex items-center gap-2">
                <Phone size={17} className="text-rose-400" />
                Direct Contact
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH SECTION */}
      <section className="relative z-10 mx-auto -mt-7 max-w-7xl px-4">
        <form
          onSubmit={handleSearch}
          className="rounded-2xl border border-white/10 bg-[#25131e]/95 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-7"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
              <Search size={21} />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Search Blood Donors
              </h2>
              <p className="text-xs text-gray-400">
                Choose your requirements to find matching donors.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="bloodGroup" className="mb-2 block text-sm font-medium text-gray-300">
                Blood Group
              </label>
              <select
                id="bloodGroup"
                value={filters.bloodGroup}
                onChange={(e) =>
                  setFilters((current) => ({
                    ...current,
                    bloodGroup: e.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-white/10 bg-[#190d15] px-4 text-sm text-white outline-none transition focus:border-rose-500"
              >
                <option value="">All Blood Groups</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="district" className="mb-2 block text-sm font-medium text-gray-300">
                District
              </label>
              <input
                id="district"
                type="text"
                placeholder="Enter district"
                value={filters.district}
                onChange={(e) =>
                  setFilters((current) => ({
                    ...current,
                    district: e.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-white/10 bg-[#190d15] px-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-rose-500"
              />
            </div>

            <div>
              <label htmlFor="upazila" className="mb-2 block text-sm font-medium text-gray-300">
                Upazila
              </label>
              <input
                id="upazila"
                type="text"
                placeholder="Enter upazila"
                value={filters.upazila}
                onChange={(e) =>
                  setFilters((current) => ({
                    ...current,
                    upazila: e.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-white/10 bg-[#190d15] px-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-rose-500"
              />
            </div>

            <div>
              <label htmlFor="search" className="mb-2 block text-sm font-medium text-gray-300">
                Search
              </label>
              <input
                id="search"
                type="text"
                placeholder="Donor name or location"
                value={filters.search}
                onChange={(e) =>
                  setFilters((current) => ({
                    ...current,
                    search: e.target.value,
                  }))
                }
                className="h-12 w-full rounded-xl border border-white/10 bg-[#190d15] px-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-rose-500"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={loading}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-6 text-sm font-semibold text-white shadow-lg shadow-rose-950/30 transition hover:from-rose-500 hover:to-red-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search size={18} />
              Search Donors
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 text-sm font-medium text-gray-300 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-white"
            >
              <RefreshCw size={16} />
              Reset Filters
            </button>
          </div>
        </form>
      </section>

      {/* DONOR RESULTS */}
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Available Blood Donors
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              {loading
                ? "Finding matching donors..."
                : `${pagination.total} donor${pagination.total === 1 ? "" : "s"} found`}
            </p>
          </div>

          {!loading && hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="flex w-fit items-center gap-2 text-sm text-rose-400 transition hover:text-rose-300"
            >
              <X size={16} />
              Clear filters
            </button>
          )}
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
            <Loader2 size={38} className="animate-spin text-rose-500" />
            <p className="mt-4 text-sm text-gray-400">
              Searching for blood donors...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-5 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-400">
              <X size={25} />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">
              Unable to Load Donors
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-gray-400">
              {error}
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-500"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && donors.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-500/10 text-rose-400">
              <Droplet size={30} />
            </div>
            <h3 className="mt-5 text-xl font-semibold text-white">
              No Donors Found
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-400">
              We couldn&apos;t find any donors matching your search.
              Try changing your blood group or location filters.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 px-5 py-3 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/20"
            >
              Show All Donors
            </button>
          </div>
        )}

        {/* DONOR CARDS */}
        {!loading && !error && donors.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {donors.map((donor) => (
                <article
                  key={donor._id}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#291522] to-[#1b1018] p-5 transition duration-300 hover:-translate-y-1 hover:border-rose-500/30 hover:shadow-xl hover:shadow-rose-950/20"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-rose-400/20 bg-rose-500/10">
                      <UserRound size={30} className="text-rose-300" />
                      {donor.image && (
                        <Image
                          src={donor.image}
                          alt={donor.name}
                          fill
                          sizes="64px"
                          unoptimized
                          className="object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-semibold text-white transition group-hover:text-rose-300">
                        {donor.name}
                      </h3>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-400">
                        <MapPin size={13} className="shrink-0 text-rose-400" />
                        <span className="truncate">
                          {[donor.upazila, donor.district]
                            .filter(Boolean)
                            .join(", ") || "Location not provided"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="my-5 flex items-center justify-between rounded-xl border border-white/5 bg-black/20 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-gray-300">
                      <Droplet size={17} className="fill-rose-500 text-rose-500" />
                      Blood Group
                    </div>
                    <span className="rounded-lg border border-rose-400/20 bg-rose-500/10 px-3 py-1.5 text-lg font-bold text-rose-400">
                      {donor.bloodGroup || "N/A"}
                    </span>
                  </div>

                  <div className="mb-5">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-gray-500">
                      Contact Number
                    </p>
                    {donor.phone ? (
                      <a
                        href={`tel:${donor.phone}`}
                        className="flex items-center gap-2 text-sm font-medium text-gray-200 transition hover:text-rose-300"
                      >
                        <Phone size={16} className="text-rose-400" />
                        {donor.phone}
                      </a>
                    ) : (
                      <p className="text-sm text-gray-500">
                        Phone number not available
                      </p>
                    )}
                  </div>

                  {donor.phone ? (
                    <a
                      href={`tel:${donor.phone}`}
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-sm font-semibold text-white transition hover:from-rose-500 hover:to-red-500"
                    >
                      <Phone size={16} />
                      Call Donor
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-white/5 text-sm font-medium text-gray-500"
                    >
                      <Phone size={16} />
                      Contact Unavailable
                    </button>
                  )}
                </article>
              ))}
            </div>

            {/* PAGINATION */}
            {pagination.totalPages > 1 && (
              <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row">
                <p className="text-sm text-gray-400">
                  Page{" "}
                  <span className="font-semibold text-white">
                    {pagination.page}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-white">
                    {pagination.totalPages}
                  </span>
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() => {
                      setLoading(true);
                      setPage((current) => Math.max(1, current - 1));
                      window.scrollTo({ top: 500, behavior: "smooth" });
                    }}
                    className="flex h-10 items-center gap-1 rounded-lg border border-white/10 px-4 text-sm text-gray-300 transition hover:border-rose-500/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages || loading}
                    onClick={() => {
                      setLoading(true);
                      setPage((current) =>
                        Math.min(pagination.totalPages, current + 1)
                      );
                      window.scrollTo({ top: 500, behavior: "smooth" });
                    }}
                    className="flex h-10 items-center gap-1 rounded-lg bg-rose-600 px-4 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* SAFETY NOTE */}
      <section className="mx-auto mt-14 max-w-7xl px-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-400/15 bg-rose-500/[0.05] p-5 sm:flex-row sm:items-start">
          <Heart
            size={20}
            className="shrink-0 fill-rose-500/20 text-rose-400"
          />
          <div>
            <h3 className="text-sm font-semibold text-rose-300">
              A Small Reminder
            </h3>
            <p className="mt-1 text-xs leading-6 text-gray-400">
              BloodLink connects donors with people who need blood.
              Please communicate with donors before making arrangements
              and confirm donation eligibility with a qualified
              healthcare professional. Always respect donors&apos;
              availability and privacy.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

// PAGE WRAPPER
export default function SearchDonorsPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#160910] text-white">
          <div className="flex flex-col items-center gap-4">
            <Loader2 size={38} className="animate-spin text-rose-500" />
            <p className="text-sm text-gray-400">
              Loading Find a Donor...
            </p>
          </div>
        </main>
      }
    >
      <SearchDonorsContent />
    </Suspense>
  );
}
