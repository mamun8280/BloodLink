
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Droplets,
  Heart,
  Loader2,
  MapPin,
  MessageSquare,
  RefreshCw,
  Send,
  User,
  Phone,
} from "lucide-react";
import { toast } from "sonner";
import { authClient, useSession } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const GEO_DATA_URL =
  "https://iqbalhasandev.github.io/bangladesh-geo-json/bangladesh-geo.json";

const districts = [
  "Bagerhat", "Bandarban", "Barguna", "Barisal", "Bhola",
  "Bogura", "Brahmanbaria", "Chandpur", "Chattogram",
  "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka",
  "Dinajpur", "Faridpur", "Feni", "Gaibandha", "Gazipur",
  "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari",
  "Khulna", "Kishoreganj", "Kurigram", "Kushtia",
  "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura",
  "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj",
  "Mymensingh", "Naogaon", "Narail", "Narayanganj",
  "Narsingdi", "Natore", "Netrokona", "Nilphamari",
  "Noakhali", "Pabna", "Panchagarh", "Patuakhali",
  "Pirojpur", "Rajbari", "Rajshahi", "Rangamati",
  "Rangpur", "Satkhira", "Shariatpur", "Sherpur",
  "Sirajganj", "Sunamganj", "Sylhet", "Tangail",
  "Thakurgaon",
];

const bloodGroups = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

type FormData = {
  recipientName: string;
  recipientPhone: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
};

type GeoUpazila = {
  name: string;
  bn_name?: string;
};

type GeoDistrict = {
  name: string;
  bn_name?: string;
  upazilas?: GeoUpazila[];
};

type GeoDivision = {
  name: string;
  districts?: GeoDistrict[];
};

type SessionUser = {
  name?: string | null;
  email?: string | null;
  role?: string;
  status?: string;
};

const initialForm: FormData = {
  recipientName: "",
  recipientPhone: "",
  recipientDistrict: "",
  recipientUpazila: "",
  hospitalName: "",
  fullAddress: "",
  bloodGroup: "",
  donationDate: "",
  donationTime: "",
  requestMessage: "",
};

const districtAliases: Record<string, string[]> = {
  barisal: ["barisal", "barishal"],
  chattogram: ["chattogram", "chattagram", "chittagong"],
  cumilla: ["cumilla", "comilla"],
  jashore: ["jashore", "jessore"],
  bogura: ["bogura", "bogra"],
};

const normalizeLocation = (value: string) =>
  value.toLowerCase().replace(/[^a-z]/g, "");

const getDistrictAliases = (district: string) => {
  const normalized = normalizeLocation(district);
  return districtAliases[normalized] || [normalized];
};

const isValidBangladeshPhone = (phone: string) => {
  return /^(?:\+8801|01)[3-9]\d{8}$/.test(phone);
};

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [form, setForm] = useState<FormData>(initialForm);

  const [geoData, setGeoData] = useState<GeoDivision[]>([]);
  const [loadingUpazilas, setLoadingUpazilas] = useState(true);
  const [upazilaError, setUpazilaError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const user = session?.user as SessionUser | undefined;

  const today = useMemo(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }, []);

  // Load Bangladesh location data
  useEffect(() => {
    let isMounted = true;

    const loadLocationData = async () => {
      try {
        const response = await fetch(GEO_DATA_URL, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            `Location data request failed: ${response.status}`
          );
        }

        const data: GeoDivision[] = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
          throw new Error("Invalid Bangladesh location data.");
        }

        const hasDistricts = data.some(
          (division) =>
            Array.isArray(division.districts) &&
            division.districts.length > 0
        );

        if (!hasDistricts) {
          throw new Error("District data is unavailable.");
        }

        if (isMounted) {
          setGeoData(data);
          setUpazilaError("");
        }
      } catch (error) {
        if (isMounted) {
          console.error("Location data loading error:", error);
          setGeoData([]);
          setUpazilaError(
            "Upazila list could not be loaded. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoadingUpazilas(false);
        }
      }
    };

    void loadLocationData();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  // Find Upazilas for selected district
  const upazilas = useMemo(() => {
    if (!form.recipientDistrict || geoData.length === 0) {
      return [];
    }

    const aliases = getDistrictAliases(form.recipientDistrict);

    for (const division of geoData) {
      const matchedDistrict = division.districts?.find(
        (district) =>
          aliases.includes(normalizeLocation(district.name))
      );

      if (matchedDistrict) {
        return (matchedDistrict.upazilas || [])
          .map((upazila) => upazila.name)
          .filter(Boolean);
      }
    }

    return [];
  }, [geoData, form.recipientDistrict]);

  // Handle form changes
  const handleChange = (
    field: keyof FormData,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === "recipientDistrict"
        ? { recipientUpazila: "" }
        : {}),
    }));
  };

  // Retry location data loading
  const handleRetryUpazilas = () => {
    setGeoData([]);
    setUpazilaError("");
    setLoadingUpazilas(true);
    setRetryCount((previous) => previous + 1);
  };

  // Submit Admin donation request
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!user) {
      toast.error("Please login to create a donation request.");
      router.push("/login");
      return;
    }

    if (user.role !== "admin") {
      toast.error("Only administrators can create donation requests.");
      router.push("/dashboard");
      return;
    }

    if (!form.recipientUpazila) {
      toast.error("Please select an Upazila.");
      return;
    }

    const recipientPhone = form.recipientPhone.trim();

    if (!isValidBangladeshPhone(recipientPhone)) {
      toast.error(
        "Please enter a valid Bangladesh mobile number."
      );
      return;
    }

    if (form.donationDate < today) {
      toast.error("Donation date cannot be in the past.");
      return;
    }

    setSubmitting(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (tokenResult.error || !token) {
        toast.error(
          "Your session has expired. Please login again."
        );
        router.push("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/admin/donation-requests`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            recipientName: form.recipientName.trim(),
            recipientDistrict: form.recipientDistrict.trim(),
            recipientUpazila: form.recipientUpazila.trim(),
            hospitalName: form.hospitalName.trim(),
            fullAddress: form.fullAddress.trim(),
            bloodGroup: form.bloodGroup.trim(),
            donationDate: form.donationDate,
            donationTime: form.donationTime,
            contactNumber: recipientPhone,
            message: form.requestMessage.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message ||
            "Failed to create donation request."
        );
      }

      toast.success(
        "Donation request created successfully!"
      );

      setForm(initialForm);

      router.push("/dashboard/admin/all-blood-donation-request");
      router.refresh();
    } catch (error) {
      console.error("Admin donation request error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-rose-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-white">
        <div className="text-center">
          <p className="mb-4">Please login to continue.</p>
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-5 text-white">
        <div className="max-w-md text-center">
          <h2 className="text-xl font-bold">Access Denied</h2>
          <p className="mt-2 text-sm text-white/50">
            You are not authorized to access this page.
          </p>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="mt-5 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-rose-500/60 focus:ring-2 focus:ring-rose-500/15";

  const selectClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#29121e] px-4 py-3 text-sm text-white outline-none transition focus:border-rose-500/60 focus:ring-2 focus:ring-rose-500/15 disabled:cursor-not-allowed disabled:opacity-50";

  const labelClass = "text-sm font-medium text-white/80";

  return (
    <div className="min-h-screen text-white">
      <div className="mx-auto max-w-5xl space-y-7">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-rose-300"
        >
          <ArrowLeft size={17} />
          Back
        </button>

        {/* Heading */}
        <div>
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-500/10">
              <Heart className="h-6 w-6 text-rose-400" />
            </div>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Create Donation Request
              </h1>
              <p className="mt-1 text-sm text-white/50">
                Create a blood donation request for a patient.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-[28px] border border-white/10 bg-white/4.5 shadow-[0_25px_80px_rgba(0,0,0,0.25)] backdrop-blur-2xl"
        >
          {/* Requester Information */}
          <div className="border-b border-white/10 px-5 py-5 sm:px-8">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <User size={19} className="text-rose-400" />
              Requester Information
            </h2>

            <p className="mt-1 text-sm text-white/45">
              Your Admin account information is automatically provided.
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Requester Name</label>
                <input
                  value={user.name || ""}
                  readOnly
                  className={`${inputClass} cursor-not-allowed opacity-70`}
                />
              </div>

              <div>
                <label className={labelClass}>Requester Email</label>
                <input
                  value={user.email || ""}
                  readOnly
                  className={`${inputClass} cursor-not-allowed opacity-70`}
                />
              </div>
            </div>
          </div>

          {/* Recipient Information */}
          <div className="border-b border-white/10 px-5 py-5 sm:px-8">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Droplets size={19} className="text-rose-400" />
              Recipient Information
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Recipient Name <span className="text-rose-400">*</span>
                </label>

                <input
                  required
                  maxLength={100}
                  value={form.recipientName}
                  onChange={(e) =>
                    handleChange("recipientName", e.target.value)
                  }
                  placeholder="Enter recipient's full name"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Recipient Phone Number{" "}
                  <span className="text-rose-400">*</span>
                </label>

                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-4 top-6.5 text-rose-300"
                  />

                  <input
                    required
                    type="tel"
                    inputMode="tel"
                    maxLength={14}
                    value={form.recipientPhone}
                    onChange={(e) =>
                      handleChange("recipientPhone", e.target.value)
                    }
                    placeholder="Enter patient's phone number (e.g. 01712345678)"
                    className={`${inputClass} pl-11`}
                  />
                </div>

                <p className="mt-1 text-xs text-white/40">
                  Example: 01712345678 or +8801712345678
                </p>
              </div>

              {/* District */}
              <div>
                <label className={labelClass}>
                  District <span className="text-rose-400">*</span>
                </label>

                <select
                  required
                  value={form.recipientDistrict}
                  onChange={(e) =>
                    handleChange("recipientDistrict", e.target.value)
                  }
                  className={selectClass}
                >
                  <option value="">Select District</option>

                  {districts.map((district) => (
                    <option key={district} value={district}>
                      {district}
                    </option>
                  ))}
                </select>
              </div>

              {/* Upazila */}
              <div>
                <label className={labelClass}>
                  Upazila / Thana{" "}
                  <span className="text-rose-400">*</span>
                </label>

                <select
                  required
                  value={form.recipientUpazila}
                  onChange={(e) =>
                    handleChange("recipientUpazila", e.target.value)
                  }
                  disabled={
                    !form.recipientDistrict ||
                    loadingUpazilas ||
                    Boolean(upazilaError) ||
                    upazilas.length === 0
                  }
                  className={selectClass}
                >
                  <option value="">
                    {!form.recipientDistrict
                      ? "Select District First"
                      : loadingUpazilas
                        ? "Loading Upazilas..."
                        : upazilaError
                          ? "Upazila unavailable"
                          : upazilas.length === 0
                            ? "No Upazila Found"
                            : "Select Upazila"}
                  </option>

                  {upazilas.map((upazila) => (
                    <option key={upazila} value={upazila}>
                      {upazila}
                    </option>
                  ))}
                </select>

                {upazilaError && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-rose-300">
                      {upazilaError}
                    </p>

                    <button
                      type="button"
                      onClick={handleRetryUpazilas}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-300 transition hover:text-white"
                    >
                      <RefreshCw size={12} />
                      Retry
                    </button>
                  </div>
                )}
              </div>

              {/* Hospital */}
              <div>
                <label className={labelClass}>
                  Hospital Name <span className="text-rose-400">*</span>
                </label>

                <input
                  required
                  maxLength={150}
                  value={form.hospitalName}
                  onChange={(e) =>
                    handleChange("hospitalName", e.target.value)
                  }
                  placeholder="Enter hospital name"
                  className={inputClass}
                />
              </div>

              {/* Address */}
              <div>
                <label className={labelClass}>
                  Full Address <span className="text-rose-400">*</span>
                </label>

                <input
                  required
                  maxLength={250}
                  value={form.fullAddress}
                  onChange={(e) =>
                    handleChange("fullAddress", e.target.value)
                  }
                  placeholder="Hospital address / location"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Donation Details */}
          <div className="border-b border-white/10 px-5 py-5 sm:px-8">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <MapPin size={19} className="text-rose-400" />
              Donation Details
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Blood Group <span className="text-rose-400">*</span>
                </label>

                <select
                  required
                  value={form.bloodGroup}
                  onChange={(e) =>
                    handleChange("bloodGroup", e.target.value)
                  }
                  className={selectClass}
                >
                  <option value="">Select Blood Group</option>

                  {bloodGroups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  Donation Date <span className="text-rose-400">*</span>
                </label>

                <div className="relative">
                  <CalendarDays
                    size={17}
                    className="absolute left-4 top-6.5 text-rose-300"
                  />

                  <input
                    required
                    type="date"
                    min={today}
                    value={form.donationDate}
                    onChange={(e) =>
                      handleChange("donationDate", e.target.value)
                    }
                    className={`${inputClass} pl-11 scheme-dark`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Donation Time <span className="text-rose-400">*</span>
                </label>

                <div className="relative">
                  <Clock
                    size={17}
                    className="absolute left-4 top-6.5 text-rose-300"
                  />

                  <input
                    required
                    type="time"
                    value={form.donationTime}
                    onChange={(e) =>
                      handleChange("donationTime", e.target.value)
                    }
                    className={`${inputClass} pl-11 scheme-dark`}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>
                  Request Message{" "}
                  <span className="text-white/40">(Optional)</span>
                </label>

                <div className="relative">
                  <MessageSquare
                    size={17}
                    className="absolute left-4 top-5 text-rose-300"
                  />

                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={form.requestMessage}
                    onChange={(e) =>
                      handleChange("requestMessage", e.target.value)
                    }
                    placeholder="Write details about the blood donation request (optional)..."
                    className={`${inputClass} resize-y pl-11`}
                  />
                </div>

                <p className="mt-1 text-right text-xs text-white/35">
                  {form.requestMessage.length}/1000
                </p>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-xs leading-5 text-white/40">
              Please make sure all information is correct before submitting.
              Your request will be submitted with Pending status.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-red-600 via-rose-600 to-red-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-950/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Send size={17} />
                  Create Donation Request
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
