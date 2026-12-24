
"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Image from "next/image";
import {
  UserRound,
  Mail,
  Droplets,
  MapPin,
  Camera,
  Pencil,
  Save,
  X,
  Loader2,
  ShieldCheck,
  Heart,
  CheckCircle2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

type UserRole = "donor" | "volunteer" | "admin";

type ProfileUser = {
  name?: string;
  email?: string;
  image?: string | null;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  role?: UserRole;
};

type ProfileData = {
  name: string;
  email: string;
  image: string;
  bloodGroup: string;
  district: string;
  upazila: string;
};

type Upazila = {
  name: string;
  bn_name?: string;
};

type DistrictData = {
  name: string;
  upazilas: Upazila[];
};

type DivisionData = {
  name: string;
  districts: DistrictData[];
};

const districts = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barisal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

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

const districtAliases: Record<string, string[]> = {
  Barisal: ["Barisal", "Barishal"],
  Chattogram: ["Chattogram", "Chattagram", "Chittagong"],
  Cumilla: ["Cumilla", "Comilla"],
  Jashore: ["Jashore", "Jessore"],
  Bogura: ["Bogura", "Bogra"],
};

const normalizeName = (value: string) =>
  value.toLowerCase().replace(/[^a-z]/g, "");

const inputClass =
  "w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-red-400/70 focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-70";

const selectClass =
  "w-full appearance-none rounded-xl border border-white/15 bg-[#301522] px-4 py-3.5 text-sm text-white outline-none transition focus:border-red-400/70 focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-70";

const glassCard =
  "rounded-3xl border border-white/15 bg-white/[0.055] shadow-xl shadow-black/10 backdrop-blur-2xl";

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-rose-300">
          <Loader2 className="size-6 animate-spin" />
          <span className="text-sm">Loading your profile...</span>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className={`${glassCard} mx-auto max-w-xl p-8 text-center`}>
        <UserRound className="mx-auto size-12 text-rose-400" />
        <h2 className="mt-4 text-xl font-bold text-white">
          Profile unavailable
        </h2>
        <p className="mt-2 text-sm text-white/50">
          Please log in to view your profile.
        </p>
      </div>
    );
  }

  return (
    <ProfileEditor
      user={session.user as ProfileUser}
    />
  );
}

function ProfileEditor({ user }: { user: ProfileUser }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [profile, setProfile] = useState<ProfileData>({
    name: user.name || "",
    email: user.email || "",
    image: user.image || "",
    bloodGroup: user.bloodGroup || "",
    district: user.district || "",
    upazila: user.upazila || "",
  });

  const [formData, setFormData] = useState<ProfileData>({
    name: user.name || "",
    email: user.email || "",
    image: user.image || "",
    bloodGroup: user.bloodGroup || "",
    district: user.district || "",
    upazila: user.upazila || "",
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  const [locationData, setLocationData] = useState<DivisionData[]>([]);
  const [isLocationLoading, setIsLocationLoading] = useState(true);

  const role = user.role || "donor";

  const roleLabel =
    role === "admin"
      ? "Administrator"
      : role === "volunteer"
        ? "Volunteer"
        : "Blood Donor";

  // Load Bangladesh district and upazila data
  useEffect(() => {
    let isMounted = true;

    const loadLocations = async () => {
      try {
        const response = await fetch(
          "https://iqbalhasandev.github.io/bangladesh-geo-json/bangladesh-geo.json"
        );

        if (!response.ok) {
          throw new Error("Unable to load location data.");
        }

        const data: DivisionData[] = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid location data.");
        }

        if (isMounted) {
          setLocationData(data);
        }
      } catch {
        if (isMounted) {
          toast.error("Could not load district and upazila data.");
        }
      } finally {
        if (isMounted) {
          setIsLocationLoading(false);
        }
      }
    };

    loadLocations();

    return () => {
      isMounted = false;
    };
  }, []);

  const upazilaOptions = useMemo(() => {
    if (!formData.district || locationData.length === 0) {
      return [];
    }

    const aliases =
      districtAliases[formData.district] || [formData.district];

    const normalizedAliases = aliases.map(normalizeName);

    let matchedDistrict: DistrictData | undefined;

    for (const division of locationData) {
      matchedDistrict = division.districts?.find((item) =>
        normalizedAliases.includes(normalizeName(item.name))
      );

      if (matchedDistrict) break;
    }

    return matchedDistrict?.upazilas || [];
  }, [formData.district, locationData]);

  const updateField = (
    field: keyof ProfileData,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleEdit = () => {
    setFormData({ ...profile });
    setAvatarFile(null);
    setAvatarPreview("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({ ...profile });
    setAvatarFile(null);
    setAvatarPreview("");
    setIsEditing(false);
  };

  const handleDistrictChange = (value: string) => {
    setFormData((previous) => ({
      ...previous,
      district: value,
      upazila: "",
    }));
  };

  const handleAvatarChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile picture must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const uploadAvatar = async (file: File): Promise<string> => {
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      throw new Error("ImgBB API key is not configured.");
    }

    const body = new FormData();
    body.append("image", file);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Profile picture upload failed.");
    }

    return result.data.url as string;
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) return;

    if (!formData.name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!formData.bloodGroup) {
      toast.error("Please select your blood group.");
      return;
    }

    if (!formData.district) {
      toast.error("Please select your district.");
      return;
    }

    if (!formData.upazila) {
      toast.error("Please select your Upazila / Thana.");
      return;
    }

    if (
      upazilaOptions.length > 0 &&
      !upazilaOptions.some(
        (item) => item.name === formData.upazila
      )
    ) {
      toast.error("Please select a valid Upazila for this district.");
      return;
    }

    try {
      setIsSaving(true);

      let imageUrl = profile.image;

      if (avatarFile) {
        setIsUploading(true);
        imageUrl = await uploadAvatar(avatarFile);
        setIsUploading(false);
      }

      const { error } = await authClient.updateUser({
        name: formData.name.trim(),
        image: imageUrl,
        bloodGroup: formData.bloodGroup,
        district: formData.district,
        upazila: formData.upazila,
      });

      if (error) {
        throw new Error(error.message || "Profile update failed.");
      }

      const updatedProfile: ProfileData = {
        ...formData,
        name: formData.name.trim(),
        image: imageUrl,
        email: profile.email,
      };

      setProfile(updatedProfile);
      setFormData(updatedProfile);
      setAvatarFile(null);
      setAvatarPreview("");
      setIsEditing(false);

      toast.success("Profile updated successfully!");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      toast.error(message);
    } finally {
      setIsSaving(false);
      setIsUploading(false);
    }
  };

  const currentAvatar =
    avatarPreview || formData.image || "";

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7 pb-10">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-rose-300/80">
            <UserRound className="size-4" />
            Account Settings
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            My <span className="text-rose-400">Profile</span>
          </h1>

          <p className="mt-2 text-sm text-white/45">
            Manage your personal information and donor details.
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={handleEdit}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-400/25 bg-linear-to-r from-red-600/20 to-rose-600/20 px-5 py-3 text-sm font-semibold text-rose-200 shadow-lg shadow-red-950/20 transition hover:border-red-400/50 hover:from-red-600/30 hover:to-rose-600/30"
          >
            <Pencil className="size-4" />
            Edit Profile
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/6 px-4 py-3 text-sm font-semibold text-white/75 transition hover:bg-white/10 disabled:opacity-50"
            >
              <X className="size-4" />
              Cancel
            </button>

            <button
              type="submit"
              form="profile-form"
              disabled={isSaving || isLocationLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-red-600 to-rose-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:from-red-500 hover:to-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {isUploading ? "Uploading..." : "Saving..."}
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Profile overview */}
      <div className={`${glassCard} relative overflow-hidden p-5 sm:p-7`}>
        <div className="pointer-events-none absolute -right-20 -top-28 size-72 rounded-full bg-rose-600/10 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 size-64 rounded-full bg-red-600/10 blur-[90px]" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          {/* Avatar */}
          <div className="relative mx-auto sm:mx-0">
            <div className="relative flex size-28 items-center justify-center overflow-hidden rounded-[28px] border border-red-400/30 bg-linear-to-br from-red-600/30 to-rose-700/30 shadow-xl shadow-red-950/30 sm:size-32">
              {currentAvatar ? (
                <Image
                  src={currentAvatar}
                  alt={formData.name || "Profile picture"}
                  fill
                  unoptimized
                  sizes="128px"
                  className="object-cover"
                />
              ) : (
                <UserRound className="size-12 text-rose-200" />
              )}
            </div>

            {isEditing && (
              <label
                htmlFor="avatar-upload"
                className="absolute -bottom-2 -right-2 flex size-10 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-linear-to-br from-red-500 to-rose-700 text-white shadow-lg transition hover:scale-105"
                title="Change profile picture"
              >
                <Camera className="size-4" />
              </label>
            )}

            <input
              id="avatar-upload"
              type="file"
              accept="image/*"
              disabled={!isEditing}
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          {/* User information */}
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div className="mb-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="rounded-full border border-rose-400/20 bg-rose-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                {roleLabel}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Active Account
              </span>
            </div>

            <h2 className="wrap-break-word text-2xl font-bold text-white sm:text-3xl">
              {profile.name || "BloodLink User"}
            </h2>

            <p className="mt-2 break-all text-sm text-white/45">
              {profile.email}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              <span className="inline-flex items-center gap-2 rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm font-bold text-rose-300">
                <Droplets className="size-4" />
                {profile.bloodGroup || "Blood group not set"}
              </span>

              <span className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/60">
                <MapPin className="size-4 text-rose-400" />
                {profile.district || "Location not set"}
              </span>
            </div>
          </div>

          {isEditing && (
            <div className="self-center rounded-xl border border-rose-400/15 bg-rose-500/10 px-3 py-2 text-xs text-rose-200 sm:self-start">
              <Camera className="mr-1.5 inline size-3.5" />
              Change your photo
            </div>
          )}
        </div>
      </div>

      {/* Profile form */}
      <form
        id="profile-form"
        onSubmit={handleSave}
        className={`${glassCard} space-y-6 p-5 sm:p-7`}
      >
        <div className="flex items-center gap-3 border-b border-white/10 pb-5">
          <div className="flex size-10 items-center justify-center rounded-xl border border-red-400/20 bg-red-500/10">
            <UserRound className="size-5 text-rose-300" />
          </div>

          <div>
            <h3 className="font-bold text-white">
              Personal Information
            </h3>
            <p className="mt-1 text-xs text-white/40">
              Your registered account details
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Full name */}
          <div>
            <label
              htmlFor="profile-name"
              className="mb-2 block text-xs font-semibold text-white/65"
            >
              Full Name
            </label>

            <div className="relative">
              <UserRound className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-rose-300/60" />

              <input
                id="profile-name"
                type="text"
                value={formData.name}
                onChange={(e) => updateField("name", e.target.value)}
                disabled={!isEditing}
                required
                autoComplete="name"
                placeholder="Your full name"
                className={`${inputClass} pl-11`}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="profile-email"
              className="mb-2 block text-xs font-semibold text-white/65"
            >
              Email Address
              <span className="ml-2 text-[10px] font-medium text-rose-300">
                (Cannot be changed)
              </span>
            </label>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-rose-300/60" />

              <input
                id="profile-email"
                type="email"
                value={formData.email}
                readOnly
                className={`${inputClass} cursor-not-allowed pl-11`}
              />

              <ShieldCheck className="absolute right-4 top-1/2 size-4 -translate-y-1/2 text-emerald-400/70" />
            </div>
          </div>

          {/* Blood group */}
          <div>
            <label
              htmlFor="profile-blood"
              className="mb-2 block text-xs font-semibold text-white/65"
            >
              Blood Group
            </label>

            <div className="relative">
              <Droplets className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-rose-300/70" />

              <select
                id="profile-blood"
                value={formData.bloodGroup}
                onChange={(e) =>
                  updateField("bloodGroup", e.target.value)
                }
                disabled={!isEditing}
                required
                className={`${selectClass} pl-11`}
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
            </div>
          </div>

          {/* District */}
          <div>
            <label
              htmlFor="profile-district"
              className="mb-2 block text-xs font-semibold text-white/65"
            >
              District
            </label>

            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-rose-300/70" />

              <select
                id="profile-district"
                value={formData.district}
                onChange={(e) =>
                  handleDistrictChange(e.target.value)
                }
                disabled={!isEditing || isLocationLoading}
                required
                className={`${selectClass} pl-11`}
              >
                <option value="" disabled>
                  Select district
                </option>

                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Upazila */}
          <div className="sm:col-span-2">
            <label
              htmlFor="profile-upazila"
              className="mb-2 block text-xs font-semibold text-white/65"
            >
              Upazila / Thana
            </label>

            <div className="relative">
              <MapPin className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-rose-300/70" />

              <select
                id="profile-upazila"
                value={formData.upazila}
                onChange={(e) =>
                  updateField("upazila", e.target.value)
                }
                disabled={
                  !isEditing ||
                  isLocationLoading ||
                  !formData.district ||
                  upazilaOptions.length === 0
                }
                required
                className={`${selectClass} pl-11`}
              >
                <option value="" disabled>
                  {!formData.district
                    ? "First select district"
                    : isLocationLoading
                      ? "Loading Upazilas..."
                      : upazilaOptions.length === 0
                        ? "No Upazila available"
                        : "Select Upazila / Thana"}
                </option>

                {upazilaOptions.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            {isEditing && (
              <p className="mt-2 text-[11px] text-white/35">
                Select a district first to see its Upazilas.
              </p>
            )}
          </div>
        </div>

        {/* Edit mode notice */}
        {isEditing && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-400/15 bg-rose-500/[0.07] p-4">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-rose-300" />

            <p className="text-xs leading-6 text-white/55">
              Your email address is protected and cannot be changed.
              Review your information before saving your changes.
            </p>
          </div>
        )}

        {/* Bottom action buttons */}
        {isEditing ? (
          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white/70 transition hover:bg-white/10 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving || isLocationLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-red-600 to-rose-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-red-950/30 transition hover:from-red-500 hover:to-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {isUploading ? "Uploading photo..." : "Saving changes..."}
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-white/40">
            <CheckCircle2 className="size-4 text-emerald-400" />
            Your profile information is saved.
          </div>
        )}
      </form>

      {/* Privacy note */}
      <div className="flex items-start gap-3 px-1">
        <Heart className="mt-0.5 size-4 shrink-0 text-rose-400" />
        <p className="text-xs leading-6 text-white/35">
          BloodLink protects your account information. Your profile
          email remains private and cannot be edited from this page.
        </p>
      </div>
    </div>
  );
}
