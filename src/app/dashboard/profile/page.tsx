
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Camera,
  Check,
  Droplet,
  Edit3,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useSession, authClient } from "@/lib/auth-client";
import Image from "next/image";

type Profile = {
  name: string;
  email: string;
  image: string;
  phone: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  role: string;
  status: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

const emptyProfile: Profile = {
  name: "",
  email: "",
  image: "",
  phone: "",
  bloodGroup: "",
  district: "",
  upazila: "",
  role: "donor",
  status: "active",
};

const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

// Fetch profile data without changing React state
async function getProfileFromAPI(): Promise<Profile> {
  const tokenResult = await authClient.token();
  const token = tokenResult.data?.token;

  if (!token) {
    throw new Error("Authentication token not found. Please login again.");
  }

  const response = await fetch(`${API_URL}/api/profile`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to load profile.");
  }

  return {
    ...emptyProfile,
    ...result.data,
  };
}

export default function ProfilePage() {
  const { data: session, isPending } = useSession();

  const userId = session?.user?.id;

  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [formData, setFormData] = useState<Profile>(emptyProfile);

  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [retryCount, setRetryCount] = useState(0);
  const [loadError, setLoadError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load profile from MongoDB
  useEffect(() => {
    if (isPending || !userId) return;

    let cancelled = false;

    const loadProfile = async () => {
      try {
        const userData = await getProfileFromAPI();

        if (cancelled) return;

        setProfile(userData);
        setFormData(userData);
        setLoadError("");
      } catch (error) {
        if (cancelled) return;

        const message =
          error instanceof Error
            ? error.message
            : "Something went wrong.";

        setLoadError(message);
        toast.error(message);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [userId, isPending, retryCount]);

  // Retry loading profile
  const handleRetry = () => {
    setLoadError("");
    setIsLoading(true);
    setRetryCount((previous) => previous + 1);
  };

  // Edit profile
  const handleEdit = () => {
    setFormData(profile);
    setIsEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  // Handle form changes
  const handleChange = (field: keyof Profile, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Upload profile image
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB.");
      return;
    }

    if (!IMGBB_API_KEY) {
      toast.error("Image upload configuration is missing.");
      return;
    }

    try {
      setIsUploading(true);

      const uploadData = new FormData();
      uploadData.append("image", file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
        {
          method: "POST",
          body: uploadData,
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Image upload failed.");
      }

      setFormData((previous) => ({
        ...previous,
        image: result.data.url,
      }));

      toast.success("Profile image uploaded successfully.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      setIsUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // Save profile to MongoDB
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Name is required.");
      return;
    }

    if (!formData.phone.trim()) {
      toast.error("Phone number is required.");
      return;
    }

    if (
      !formData.bloodGroup ||
      !formData.district.trim() ||
      !formData.upazila.trim()
    ) {
      toast.error("Please complete all required profile information.");
      return;
    }

    try {
      setIsSaving(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found.");
      }

      const response = await fetch(`${API_URL}/api/profile/update`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          image: formData.image,
          phone: formData.phone.trim(),
          bloodGroup: formData.bloodGroup,
          district: formData.district.trim(),
          upazila: formData.upazila.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Profile update failed.");
      }

      const updatedProfile: Profile = {
        ...emptyProfile,
        ...result.data,
      };

      setProfile(updatedProfile);
      setFormData(updatedProfile);
      setIsEditing(false);

      toast.success("Your profile has been updated.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const initials =
    profile.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "BL";

  // Authentication required
  if (!isPending && !userId) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-5">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/4.5 p-8 text-center backdrop-blur-2xl">
          <ShieldCheck className="mx-auto mb-4 h-9 w-9 text-rose-400" />

          <h2 className="text-xl font-semibold text-white">
            Authentication required
          </h2>

          <p className="mt-2 text-sm text-white/50">
            Please login to view your profile.
          </p>

          <Link
            href="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-rose-500"
          >
            Login
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  // Loading state
  if (isPending || isLoading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-300/20 bg-rose-500/10">
            <Loader2 className="h-6 w-6 animate-spin text-rose-400" />
          </div>

          <p className="text-sm tracking-wide text-rose-100/50">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  // Profile loading error
  if (loadError) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-5">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/4.5 p-8 text-center backdrop-blur-2xl">
          <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-rose-400" />

          <h2 className="text-xl font-semibold text-white">
            Unable to load profile
          </h2>

          <p className="mt-3 text-sm text-white/50">{loadError}</p>

          <button
            type="button"
            onClick={handleRetry}
            className="mt-6 rounded-full bg-linear-to-r from-red-600 to-rose-600 px-7 py-3 text-sm font-semibold text-white transition hover:brightness-110"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 text-white sm:px-6 lg:px-8">
      {/* Background atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-rose-600/9 blur-[120px]" />
        <div className="absolute -right-40 top-[35%] h-96 w-96 rounded-full bg-red-700/10 blur-[130px]" />
        <div className="absolute bottom-0 left-[35%] h-72 w-72 rounded-full bg-pink-500/6 blur-[110px]" />
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Top navigation */}
        <div className="mb-10 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="group inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-white"
          >
            <ArrowLeft
              size={17}
              className="transition group-hover:-translate-x-1"
            />
            Back to dashboard
          </Link>

          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-rose-200/50">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            BloodLink / Account
          </div>
        </div>

        {/* Heading */}
        <div className="mb-10">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.35em] text-rose-300/70">
            Personal information
          </p>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-4xl font-light tracking-tight sm:text-5xl lg:text-6xl">
                Your{" "}
                <span className="font-semibold text-rose-300">
                  Profile.
                </span>
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-6 text-white/45">
                Your identity, your details, and the information that helps
                make every donation meaningful.
              </p>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={handleEdit}
                className="inline-flex w-fit items-center gap-2 rounded-full border border-rose-300/20 bg-rose-500/9 px-5 py-3 text-sm font-medium text-rose-100 transition duration-300 hover:border-rose-300/40 hover:bg-rose-500/16"
              >
                <Edit3 size={15} />
                Edit profile
              </button>
            )}
          </div>
        </div>

        {/* Main profile surface */}
        <div className="overflow-hidden rounded-[30px] border border-white/10 bg-white/[0.035] shadow-[0_30px_100px_rgba(0,0,0,0.25)] backdrop-blur-3xl">
          {/* Identity section */}
          <div className="relative border-b border-white/8 px-6 py-8 sm:px-10 sm:py-10">
            <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-rose-500/6 blur-[90px]" />

            <div className="relative flex flex-col gap-7 sm:flex-row sm:items-center">
              {/* Avatar */}
              <div className="relative h-28 w-28 shrink-0">
                <div className="absolute -inset-1 rounded-full border border-rose-300/20" />

                <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-linear-to-br from-rose-500/30 to-red-950/60 text-3xl font-semibold text-rose-100 shadow-[0_10px_40px_rgba(225,29,72,0.15)]">
                  {isEditing ? (
                    formData.image ? (
                      <Image
                            src={formData.image}
                            alt="Profile"
                            width={112}
                            height={112}
                            className="h-full w-full object-cover"
                          />
                    ) : (
                      initials
                    )
                  ) : profile.image ? (
                    <Image
                      src={profile.image}
                      alt={profile.name}
                      width={112}
                      height={112}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>

                {isEditing && (
                  <>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      aria-label="Upload profile image"
                      className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-rose-600 text-white shadow-lg transition hover:bg-rose-500 disabled:opacity-60"
                    >
                      {isUploading ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Camera size={15} />
                      )}
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                  </>
                )}
              </div>

              {/* Name and email */}
              <div className="min-w-0 flex-1">
                {isEditing ? (
                  <div className="max-w-xl">
                    <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                      Full name
                    </label>

                    <input
                      value={formData.name}
                      onChange={(event) =>
                        handleChange("name", event.target.value)
                      }
                      placeholder="Your full name"
                      className="w-full border-b border-white/15 bg-transparent pb-3 text-2xl font-medium text-white outline-none transition placeholder:text-white/20 focus:border-rose-400 sm:text-3xl"
                    />
                  </div>
                ) : (
                  <h2 className="wrap-break-word text-3xl font-medium tracking-tight sm:text-4xl">
                    {profile.name || "Your name"}
                  </h2>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/45">
                  <span className="inline-flex items-center gap-2">
                    <Mail size={14} className="text-rose-300/70" />
                    {profile.email}
                  </span>

                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck size={14} className="text-emerald-400/80" />
                    {profile.status === "blocked"
                      ? "Blocked"
                      : "Active account"}
                  </span>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full border border-rose-300/20 bg-rose-500/8 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-rose-200">
                    {profile.role || "Donor"}
                  </span>

                  {profile.bloodGroup && (
                    <span className="rounded-full border border-white/10 bg-white/4 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/65">
                      {profile.bloodGroup} blood
                    </span>
                  )}
                </div>
              </div>

              {/* Blood group highlight */}
              <div className="flex shrink-0 items-center gap-4 border-t border-white/8 pt-6 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.25em] text-white/35">
                    Blood group
                  </p>

                  <div className="mt-1 flex items-center gap-2">
                    <Droplet
                      size={19}
                      className="fill-rose-500/20 text-rose-400"
                    />

                    <span className="text-4xl font-semibold tracking-tight text-rose-300">
                      {profile.bloodGroup || "--"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {isEditing && (
              <p className="mt-5 text-xs text-white/35">
                Click the camera icon to change your profile picture.
              </p>
            )}
          </div>

          {/* Details form */}
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Contact */}
              <section className="border-b border-white/8 px-6 py-8 sm:px-10 md:border-r">
                <div className="mb-7 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose-300/65">
                      01 / Contact
                    </p>

                    <h3 className="mt-2 text-lg font-medium">
                      Get in touch
                    </h3>
                  </div>

                  <Phone size={18} className="text-white/25" />
                </div>

                <div className="space-y-7">
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                      Email address
                    </p>

                    <div className="flex items-center gap-3 text-sm text-white/75">
                      <Mail size={15} className="shrink-0 text-rose-300/60" />
                      <span className="break-all">
                        {profile.email || "Not provided"}
                      </span>
                    </div>

                    <p className="mt-2 pl-7 text-[10px] text-white/25">
                      Email is managed by your authentication account.
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                      Phone number
                    </p>

                    {isEditing ? (
                      <input
                        value={formData.phone}
                        onChange={(event) =>
                          handleChange("phone", event.target.value)
                        }
                        placeholder="Enter phone number"
                        className="w-full border-b border-white/15 bg-transparent pb-2 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-rose-400"
                      />
                    ) : (
                      <div className="flex items-center gap-3 text-sm text-white/75">
                        <Phone
                          size={15}
                          className="shrink-0 text-rose-300/60"
                        />
                        {profile.phone || "Not provided"}
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Location */}
              <section className="border-b border-white/8 px-6 py-8 sm:px-10">
                <div className="mb-7 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose-300/65">
                      02 / Location
                    </p>

                    <h3 className="mt-2 text-lg font-medium">
                      Where you are
                    </h3>
                  </div>

                  <MapPin size={18} className="text-white/25" />
                </div>

                <div className="space-y-7">
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                      District
                    </p>

                    {isEditing ? (
                      <input
                        value={formData.district}
                        onChange={(event) =>
                          handleChange("district", event.target.value)
                        }
                        placeholder="Enter district"
                        className="w-full border-b border-white/15 bg-transparent pb-2 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-rose-400"
                      />
                    ) : (
                      <div className="flex items-center gap-3 text-sm text-white/75">
                        <MapPin
                          size={15}
                          className="shrink-0 text-rose-300/60"
                        />
                        {profile.district || "Not provided"}
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                      Upazila / Thana
                    </p>

                    {isEditing ? (
                      <input
                        value={formData.upazila}
                        onChange={(event) =>
                          handleChange("upazila", event.target.value)
                        }
                        placeholder="Enter upazila or thana"
                        className="w-full border-b border-white/15 bg-transparent pb-2 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-rose-400"
                      />
                    ) : (
                      <div className="flex items-center gap-3 text-sm text-white/75">
                        <MapPin
                          size={15}
                          className="shrink-0 text-rose-300/60"
                        />
                        {profile.upazila || "Not provided"}
                      </div>
                    )}
                  </div>
                </div>
              </section>

              {/* Donation identity */}
              <section className="px-6 py-8 sm:px-10 md:col-span-2">
                <div className="mb-7 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose-300/65">
                      03 / Donation identity
                    </p>

                    <h3 className="mt-2 text-lg font-medium">
                      Your donor information
                    </h3>
                  </div>

                  <Droplet size={19} className="text-rose-300/60" />
                </div>

                <div className="max-w-md">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
                    Blood group
                  </p>

                  {isEditing ? (
                    <select
                      value={formData.bloodGroup}
                      onChange={(event) =>
                        handleChange("bloodGroup", event.target.value)
                      }
                      className="w-full appearance-none rounded-xl border border-white/10 bg-[#28111d] px-4 py-3 text-sm text-white outline-none transition focus:border-rose-400/50"
                    >
                      <option value="" disabled>
                        Select blood group
                      </option>

                      {bloodGroups.map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex items-center justify-between rounded-2xl border border-rose-300/15 bg-rose-500/4.5 px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10">
                          <Droplet className="h-5 w-5 text-rose-300" />
                        </div>

                        <div>
                          <p className="text-sm font-medium text-white">
                            {profile.bloodGroup || "Not provided"}
                          </p>

                          <p className="mt-0.5 text-[10px] text-white/35">
                            Registered blood group
                          </p>
                        </div>
                      </div>

                      <Check size={17} className="text-rose-300/60" />
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Edit actions */}
            {isEditing && (
              <div className="flex flex-col-reverse gap-3 border-t border-white/8 bg-white/2 px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-10">
                <p className="text-xs text-white/35">
                  Make sure your information is correct before saving.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 px-6 py-3 text-sm text-white/65 transition hover:border-white/25 hover:text-white disabled:opacity-50"
                  >
                    <X size={15} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving || isUploading}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-rose-600 px-7 py-3 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(225,29,72,0.20)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Save changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="mt-6 flex flex-col gap-2 text-[10px] text-white/25 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2">
            <UserRound size={12} />
            Your BloodLink identity
          </p>

          <p>Every drop matters. Every donor makes a difference.</p>
        </div>
      </div>
    </div>
  );
}
