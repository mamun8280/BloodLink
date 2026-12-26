
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Droplets,
  Heart,
  Loader2,
  MapPin,
  MessageSquare,
  Building2,
  User,
  Phone,
  ClipboardList,
  Mail,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type PersonInfo = {
  name?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
};

type SessionUser = {
  name?: string;
  email?: string;
  phone?: string;
  phoneNumber?: string;
  role?: string;
  status?: string;
};

type DonationRequest = {
  _id?: string;
  recipientName?: string;
  recipientPhone?: string;
  recipientDistrict?: string;
  recipientUpazila?: string;
  district?: string;
  upazila?: string;
  hospitalName?: string;
  fullAddress?: string;
  bloodGroup?: string;
  donationDate?: string;
  donationTime?: string;
  requestMessage?: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;

  requesterName?: string;
  requesterEmail?: string;
  requesterPhone?: string;
  requester?: PersonInfo;
  createdBy?: PersonInfo;
  user?: PersonInfo;
};

const statusStyles: Record<string, string> = {
  pending:
    "border-yellow-400/20 bg-yellow-400/10 text-yellow-300",
  inprogress:
    "border-blue-400/20 bg-blue-400/10 text-blue-300",
  done:
    "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  canceled:
    "border-red-400/20 bg-red-400/10 text-red-300",
};

const formatStatus = (status?: string) => {
  if (!status) return "Unknown";

  if (status.toLowerCase() === "inprogress") {
    return "In Progress";
  }

  return status.charAt(0).toUpperCase() + status.slice(1);
};

const formatDate = (date?: string) => {
  if (!date) return "Not provided";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (date?: string) => {
  if (!date) return "Not provided";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function InfoCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value?: string;
}) {
  return (
    <div className="group rounded-2xl border border-white/10 bg-[#180d15]/70 p-4 transition duration-300 hover:border-rose-400/25 hover:bg-rose-500/5">
      <div className="flex items-center gap-2 text-xs font-medium text-white/45">
        <Icon
          size={16}
          className="shrink-0 text-rose-400"
        />
        {label}
      </div>

      <p className="mt-3 wrap-break-word text-sm font-semibold text-white">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-500/10">
        <Icon size={19} className="text-rose-400" />
      </div>

      <div>
        <h2 className="text-base font-bold text-white sm:text-lg">
          {title}
        </h2>
        <p className="mt-1 text-xs text-white/40">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function DonationRequestDetailsPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const requestId = params.id;

  const { data: session, isPending } = useSession();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);

  const user = session?.user as SessionUser | undefined;

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!requestId) return;

    let isMounted = true;

    const loadRequest = async () => {
      try {
        if (user.role !== "donor") {
          toast.error("Only donors can view their donation requests.");
          router.replace("/dashboard");
          return;
        }

        if (user.status === "blocked") {
          toast.error("Your account is blocked.");
          router.replace("/dashboard");
          return;
        }

        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (tokenResult.error || !token) {
          toast.error("Your session has expired. Please login again.");
          router.push("/login");
          return;
        }

        const response = await fetch(
          `${API_URL}/api/donation-requests/${requestId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load donation request."
          );
        }

        const data = (
          result.data?.request ??
          result.data?.donationRequest ??
          result.request ??
          result.data ??
          result.donationRequest
        ) as DonationRequest | undefined;

        if (!data) {
          throw new Error("Donation request data was not found.");
        }

        if (isMounted) {
          setRequest(data);
        }
      } catch (error) {
        console.error("Load donation request error:", error);

        if (isMounted) {
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load donation request."
          );

          router.replace("/dashboard/my-donation-requests");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadRequest();

    return () => {
      isMounted = false;
    };
  }, [isPending, user, requestId, router]);

  if (isPending || !user || loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
      </div>
    );
  }

  if (!request) return null;

  // Requester information
  const requesterName =
    request.requesterName ||
    request.requester?.name ||
    request.createdBy?.name ||
    request.user?.name ||
    user.name;

  const requesterEmail =
    request.requesterEmail ||
    request.requester?.email ||
    request.createdBy?.email ||
    request.user?.email ||
    user.email;

  const requesterPhone =
    request.requesterPhone ||
    request.requester?.phone ||
    request.requester?.phoneNumber ||
    request.createdBy?.phone ||
    request.createdBy?.phoneNumber ||
    request.user?.phone ||
    request.user?.phoneNumber ||
    user.phone ||
    user.phoneNumber;

  return (
    <div className="min-h-screen pb-10 text-white">
      <div className="mx-auto max-w-5xl space-y-7">

        {/* Back Navigation */}
        <button
          type="button"
          onClick={() =>
            router.push("/dashboard/my-donation-requests")
          }
          className="inline-flex items-center gap-2 text-sm font-medium text-white/55 transition hover:text-rose-300"
        >
          <ArrowLeft size={17} />
          Back to My Requests
        </button>

        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-500/10">
                <ClipboardList className="h-6 w-6 text-rose-400" />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Donation Request Details
                </h1>

                <p className="mt-1 text-sm text-white/45">
                  All information about this donation request.
                </p>
              </div>
            </div>
          </div>

          <span
            className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
              statusStyles[request.status || ""] ||
              "border-white/10 bg-white/5 text-white/60"
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {formatStatus(request.status)}
          </span>
        </div>

        {/* Blood Group Banner */}
        <div className="relative overflow-hidden rounded-[28px] border border-rose-400/20 bg-linear-to-br from-rose-950/90 via-[#351322] to-[#1c0c16] p-6 shadow-xl shadow-black/20 sm:p-8">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-rose-500/10 blur-3xl" />
          <div className="absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-red-500/10 blur-3xl" />

          <div className="relative flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div>
              <p className="text-sm font-medium text-rose-200/60">
                Required Blood Group
              </p>

              <h2 className="mt-2 text-5xl font-black tracking-tight text-white sm:text-6xl">
                {request.bloodGroup || "N/A"}
              </h2>

              <p className="mt-3 text-sm text-white/50">
                Every donation can help save a life.
              </p>
            </div>

            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-rose-300/20 bg-rose-500/10">
              <Droplets size={42} className="text-rose-400" />
            </div>
          </div>
        </div>

        {/* Patient Information */}
        <section className="rounded-[26px] border border-white/10 bg-white/4.5 p-5 shadow-xl shadow-black/10 backdrop-blur-2xl sm:p-7">
          <SectionHeader
            icon={Heart}
            title="Patient Information"
            description="Personal details of the person who needs blood."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoCard
              icon={User}
              label="Patient Name"
              value={request.recipientName}
            />

            <InfoCard
              icon={Phone}
              label="Patient Phone Number"
              value={request.recipientPhone}
            />

            <InfoCard
              icon={MapPin}
              label="District"
              value={
                request.recipientDistrict || request.district
              }
            />

            <InfoCard
              icon={MapPin}
              label="Upazila / Thana"
              value={
                request.recipientUpazila || request.upazila
              }
            />
          </div>
        </section>

        {/* Hospital Information */}
        <section className="rounded-[26px] border border-white/10 bg-white/4.5 p-5 shadow-xl shadow-black/10 backdrop-blur-2xl sm:p-7">
          <SectionHeader
            icon={Building2}
            title="Hospital Information"
            description="Hospital and location where blood is needed."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoCard
              icon={Building2}
              label="Hospital Name"
              value={request.hospitalName}
            />

            <InfoCard
              icon={MapPin}
              label="Full Address"
              value={request.fullAddress}
            />
          </div>
        </section>

        {/* Donation Schedule */}
        <section className="rounded-[26px] border border-white/10 bg-white/4.5 p-5 shadow-xl shadow-black/10 backdrop-blur-2xl sm:p-7">
          <SectionHeader
            icon={CalendarDays}
            title="Donation Schedule"
            description="Date and time when the blood donation is required."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoCard
              icon={CalendarDays}
              label="Donation Date"
              value={formatDate(request.donationDate)}
            />

            <InfoCard
              icon={Clock}
              label="Donation Time"
              value={request.donationTime}
            />
          </div>
        </section>

        {/* Request Message */}
        <section className="rounded-[26px] border border-white/10 bg-white/4.5 p-5 shadow-xl shadow-black/10 backdrop-blur-2xl sm:p-7">
          <SectionHeader
            icon={MessageSquare}
            title="Request Message"
            description="Additional information provided with this request."
          />

          <div className="rounded-2xl border border-white/10 bg-[#180d15]/70 p-5">
            <p className="whitespace-pre-wrap wrap-break-word text-sm leading-7 text-white/75">
              {request.requestMessage ||
                "No additional message provided."}
            </p>
          </div>
        </section>

        {/* Requester Information - Patient Information এর পরে */}
        <section className="rounded-[26px] border border-rose-400/15 bg-white/4.5 p-5 shadow-xl shadow-black/10 backdrop-blur-2xl sm:p-7">
          <SectionHeader
            icon={User}
            title="Requester Information"
            description="Details of the person who created this donation request."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <InfoCard
              icon={User}
              label="Requester Name"
              value={requesterName}
            />

            <InfoCard
              icon={Phone}
              label="Requester Phone Number"
              value={requesterPhone}
            />

            <InfoCard
              icon={Mail}
              label="Requester Email"
              value={requesterEmail}
            />

            <InfoCard
              icon={CalendarDays}
              label="Request Created At"
              value={formatDateTime(request.createdAt)}
            />
          </div>
        </section>

        {/* Footer Actions */}
        <div className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={() =>
              router.push("/dashboard/my-donation-requests")
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white/75 transition hover:bg-white/10"
          >
            <ArrowLeft size={17} />
            Back to My Requests
          </button>

          {request.status === "pending" && (
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/dashboard/my-donation-requests/${requestId}/edit`
                )
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-red-600 via-rose-600 to-red-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-950/30 transition hover:brightness-110"
            >
              <ClipboardList size={17} />
              Edit Request
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
