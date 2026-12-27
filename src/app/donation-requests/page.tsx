
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Droplet,
  MapPin,
  CalendarDays,
  Clock,
  RefreshCw,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type DonationRequest = {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  status: string;
};

type ApiResponse = {
  data?: DonationRequest[];
  message?: string;
};

export default function DonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRequests = useCallback(async (signal?: AbortSignal) => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/api/public/donation-requests?limit=12`,
        {
          cache: "no-store",
          signal,
        }
      );

      if (!response.ok) {
        throw new Error("Donation requests could not be loaded.");
      }

      const result: ApiResponse = await response.json();

      setRequests(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load donation requests. Please try again."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(() => {
      void fetchRequests(controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [fetchRequests]);

  const handleRetry = () => {
    setLoading(true);
    void fetchRequests();
  };

  return (
    <main className="min-h-screen bg-[#160910] px-4 pb-20 pt-32 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-rose-400">
            BloodLink Community
          </p>

          <h1 className="text-3xl font-bold sm:text-5xl">
            Blood Donation Requests
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-400 sm:text-base">
            Find people who urgently need blood and help save a life.
          </p>
        </div>

        {loading ? (
          <div className="py-20 text-center text-gray-400">
            Loading donation requests...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center">
            <p className="mb-4 text-rose-300">{error}</p>

            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-5 py-2.5 font-semibold transition hover:bg-rose-500"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/4 p-12 text-center text-gray-400">
            No donation requests found.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((request) => (
              <article
                key={request._id}
                className="rounded-2xl border border-rose-500/20 bg-white/4 p-6 shadow-lg shadow-black/10 transition hover:border-rose-400/50"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-rose-300">
                    <Droplet size={17} />
                    Blood Required
                  </span>

                  <span className="rounded-xl bg-rose-600/15 px-4 py-2 text-xl font-bold text-rose-400">
                    {request.bloodGroup}
                  </span>
                </div>

                <h2 className="mb-4 text-xl font-bold">
                  {request.recipientName}
                </h2>

                <div className="space-y-3 text-sm text-gray-400">
                  <p className="flex items-start gap-2">
                    <MapPin
                      size={17}
                      className="shrink-0 text-rose-400"
                    />
                    {request.recipientUpazila},{" "}
                    {request.recipientDistrict}
                  </p>

                  <p className="flex items-start gap-2">
                    <MapPin
                      size={17}
                      className="shrink-0 text-rose-400"
                    />
                    {request.hospitalName || "Hospital not specified"}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays
                      size={17}
                      className="text-rose-400"
                    />
                    {request.donationDate || "Date not specified"}
                  </p>

                  <p className="flex items-center gap-2">
                    <Clock size={17} className="text-rose-400" />
                    {request.donationTime || "Time not specified"}
                  </p>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold capitalize text-amber-300">
                    {request.status}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            href="/search-donors"
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 font-semibold transition hover:bg-rose-500"
          >
            <Droplet size={18} />
            Find a Donor
          </Link>
        </div>
      </div>
    </main>
  );
}
