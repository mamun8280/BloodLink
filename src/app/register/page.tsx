"use client";

import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Droplets,
  MapPin,
  Camera,
  ShieldCheck,
  ArrowRight,
  HeartHandshake,
  Loader2,
  X,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

type Upazila = {
  name: string;
  bn_name?: string;
};

type DistrictData = {
  name: string;
  bn_name?: string;
  upazilas: Upazila[];
};

type DivisionData = {
  name: string;
  districts: DistrictData[];
};

const districts = [
  "Bagerhat", "Bandarban", "Barguna", "Barisal", "Bhola",
  "Bogura", "Brahmanbaria", "Chandpur", "Chattogram",
  "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur",
  "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj",
  "Habiganj", "Jamalpur", "Jashore", "Jhalokati", "Jhenaidah",
  "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj",
  "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur",
  "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon",
  "Narail", "Narayanganj", "Narsingdi", "Natore",
  "Netrokona", "Nilphamari", "Noakhali", "Pabna",
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari",
  "Rajshahi", "Rangamati", "Rangpur", "Satkhira",
  "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj",
  "Sylhet", "Tangail", "Thakurgaon",
];

const bloodGroups = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
];

const normalizeName = (value: string) =>
  value.toLowerCase().replace(/[^a-z]/g, "");

const districtAliases: Record<string, string[]> = {
  Barisal: ["Barisal", "Barishal"],
  Chattogram: ["Chattogram", "Chattagram", "Chittagong"],
  Cumilla: ["Cumilla", "Comilla"],
  Jashore: ["Jashore", "Jessore"],
  Bogura: ["Bogura", "Bogra"],
};

const inputClass =
  "w-full rounded-xl border border-white/15 bg-white/[0.07] py-3.5 pl-12 pr-4 text-sm text-white outline-none placeholder:text-white/30 transition focus:border-red-400/70 focus:ring-4 focus:ring-red-500/10";

const selectClass =
  "w-full appearance-none rounded-xl border border-white/15 bg-[#301522] py-3.5 pl-12 pr-10 text-sm text-white outline-none transition focus:border-red-400/70 focus:ring-4 focus:ring-red-500/10 disabled:cursor-not-allowed disabled:opacity-40";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [locationData, setLocationData] = useState<DivisionData[]>([]);
  const [isLocationLoading, setIsLocationLoading] = useState(true);
  const [locationError, setLocationError] = useState("");

  // Load Bangladesh location data
  useEffect(() => {
    let isMounted = true;

    const loadLocations = async () => {
      try {
        setLocationError("");

        const response = await fetch(
          "https://iqbalhasandev.github.io/bangladesh-geo-json/bangladesh-geo.json"
        );

        if (!response.ok) {
          throw new Error("Unable to load location data.");
        }

        const data: DivisionData[] = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
          throw new Error("Invalid location data.");
        }

        if (isMounted) {
          setLocationData(data);
        }
      } catch {
        if (isMounted) {
          setLocationError(
            "Location data could not be loaded. Please refresh the page."
          );
          toast.error("Unable to load district and Upazila data.");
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

  // Clean up image preview URL
  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  // Get Upazila options based on selected district
  const upazilaOptions = useMemo(() => {
    if (!district || locationData.length === 0) {
      return [];
    }

    const aliases = districtAliases[district] || [district];
    const normalizedAliases = aliases.map(normalizeName);

    let matchedDistrict: DistrictData | undefined;

    for (const division of locationData) {
      matchedDistrict = division.districts?.find((item) =>
        normalizedAliases.includes(normalizeName(item.name))
      );

      if (matchedDistrict) break;
    }

    return matchedDistrict?.upazilas || [];
  }, [district, locationData]);

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setUpazila("");
  };

  // Avatar validation
  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile picture must be smaller than 5MB.");
      e.target.value = "";
      return;
    }

    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
    toast.success("Profile picture selected.");
  };

  const removeAvatar = () => {
    setAvatar(null);
    setAvatarPreview("");
    toast.success("Profile picture removed.");
  };

  // ImgBB upload (optional)
  const uploadAvatar = async (): Promise<string | undefined> => {
    if (!avatar) return undefined;

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      throw new Error("ImgBB API key is not configured.");
    }

    const formData = new FormData();
    formData.append("image", avatar);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success || !result.data?.url) {
      throw new Error("Profile picture upload failed. Please try again.");
    }

    return result.data.url as string;
  };

  // Registration
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    const cleanPhone = phone.replace(/[\s-]/g, "");
    const phoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;

    if (!phoneRegex.test(cleanPhone)) {
      toast.error(
        "Please enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX)."
      );
      return;
    }

    if (!bloodGroup) {
      toast.error("Please select your blood group.");
      return;
    }

    if (!district) {
      toast.error("Please select your district.");
      return;
    }

    if (!upazila) {
      toast.error("Please select your Upazila / Thana.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setIsLoading(true);

      let uploadedImage: string | undefined;

      if (avatar) {
        setIsUploading(true);
        toast.loading("Uploading profile picture...", {
          id: "avatar-upload",
        });

        uploadedImage = await uploadAvatar();

        toast.success("Profile picture uploaded.", {
          id: "avatar-upload",
        });
      }

      const { error: registerError } =
        await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: cleanPhone,
          bloodGroup,
          district,
          upazila,
          ...(uploadedImage ? { image: uploadedImage } : {}),
          callbackURL: "/dashboard",
        });

      if (registerError) {
        throw new Error(
          registerError.message || "Registration failed."
        );
      }

      toast.success("Your BloodLink account has been created!");

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.dismiss("avatar-upload");

      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";

      toast.error(message);
    } finally {
      setIsLoading(false);
      setIsUploading(false);
    }
  };

  return (
    <main className="relative isolate min-h-[calc(100svh-76px)] overflow-hidden bg-[#160910] text-white">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_15%_20%,rgba(225,29,72,0.35),transparent_40%),radial-gradient(ellipse_at_85%_75%,rgba(190,18,60,0.3),transparent_40%),linear-gradient(135deg,#160910,#3b1020_50%,#190b13)]" />

      <div className="pointer-events-none absolute -left-32 top-10 -z-10 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-red-500/20 blur-[120px]" />

      <div className="relative mx-auto flex min-h-[calc(100svh-76px)] max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[30px] border border-white/20 bg-white/9 shadow-[0_30px_100px_rgba(0,0,0,0.4)] backdrop-blur-3xl lg:grid-cols-[0.9fr_1.1fr]">
          {/* Left Panel */}
          <section className="relative hidden flex-col justify-between overflow-hidden border-r border-white/10 bg-linear-to-br from-red-950/70 via-[#3b1020]/80 to-[#190b13]/90 p-10 lg:flex">
            <div className="absolute -right-24 top-20 h-72 w-72 rounded-full border border-red-300/10" />
            <div className="absolute -right-12 top-32 h-48 w-48 rounded-full border border-red-300/10" />

            <div className="relative">
              <Link href="/" className="inline-flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-300/20 bg-red-500/15">
                  <Heart className="h-6 w-6 fill-red-500 text-red-400" />
                </div>

                <span className="text-2xl font-bold tracking-tight">
                  Blood<span className="text-red-400">Link</span>
                </span>
              </Link>

              <div className="mt-24">
                <span className="inline-flex items-center gap-2 rounded-full border border-red-300/20 bg-red-500/10 px-4 py-2 text-xs font-medium text-red-200">
                  <HeartHandshake className="h-4 w-4" />
                  Join our life-saving community
                </span>

                <h1 className="mt-7 text-4xl font-bold leading-tight xl:text-5xl">
                  One account.
                  <br />
                  <span className="text-red-400">One connection.</span>
                  <br />
                  Many lives saved.
                </h1>

                <p className="mt-6 max-w-md text-sm leading-7 text-white/55">
                  Become a part of a community that connects blood donors
                  with people who need help. Your small step can make a
                  life-changing difference.
                </p>
              </div>
            </div>

            <div className="relative mt-16 space-y-5">
              {[
                {
                  icon: Droplets,
                  title: "Find blood donors",
                  description: "Connect with donors near your location.",
                },
                {
                  icon: ShieldCheck,
                  title: "Safe community",
                  description: "A trusted platform for blood donation.",
                },
                {
                  icon: HeartHandshake,
                  title: "Make an impact",
                  description: "Help someone get another chance at life.",
                },
              ].map((item) => (
                <div key={item.title} className="flex items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/6">
                    <item.icon className="h-5 w-5 text-red-400" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-white/90">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-white/45">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <p className="relative mt-12 text-xs text-white/30">
              © 2026 BloodLink. Together, we save lives.
            </p>
          </section>

          {/* Register Form */}
          <section className="p-5 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-xl">
              <div className="mb-8 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 lg:hidden">
                  <Heart className="h-7 w-7 fill-red-500 text-red-400" />
                  <span className="text-xl font-bold">
                    Blood<span className="text-red-400">Link</span>
                  </span>
                </Link>

                <div className="ml-auto text-right text-xs text-white/45">
                  Already have an account?
                  <Link
                    href="/login"
                    className="ml-1.5 font-semibold text-red-400 transition hover:text-red-300"
                  >
                    Sign in
                  </Link>
                </div>
              </div>

              <div className="mb-7">
                <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/10">
                  <User className="h-5 w-5 text-red-400" />
                </div>

                <h2 className="text-3xl font-bold tracking-tight">
                  Create your account
                </h2>

                <p className="mt-2 text-sm text-white/45">
                  Join BloodLink and become someone&apos;s hope.
                </p>
              </div>

              {/* Optional Avatar */}
              <div className="mb-7 flex items-center gap-5 rounded-2xl border border-white/10 bg-white/6 p-4 backdrop-blur-xl">
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-red-400/20 bg-red-500/10">
                  {avatarPreview ? (
                    <Image
                      src={avatarPreview}
                      alt="Profile preview"
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <Camera className="h-7 w-7 text-red-300/70" />
                  )}

                  {avatarPreview && (
                    <button
                      type="button"
                      onClick={removeAvatar}
                      className="absolute right-1 top-1 z-10 rounded-full bg-black/70 p-1 text-white transition hover:bg-red-600"
                      aria-label="Remove profile picture"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold">Profile picture</h3>

                  <p className="mt-1 text-xs text-white/40">
                    Upload a clear photo. Maximum size 5MB.
                  </p>

                  <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20">
                    <Camera className="h-3.5 w-3.5" />
                    {avatar ? "Change photo" : "Upload photo"}

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Name and Email */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-2 block text-xs font-semibold text-white/70"
                    >
                      Full name <span className="text-red-400">*</span>
                    </label>

                    <div className="relative">
                      <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                      <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        required
                        autoComplete="name"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-xs font-semibold text-white/70"
                    >
                      Email address <span className="text-red-400">*</span>
                    </label>

                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        autoComplete="email"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-xs font-semibold text-white/70"
                  >
                    Phone number <span className="text-red-400">*</span>
                  </label>

                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      required
                      maxLength={16}
                      autoComplete="tel"
                      className={inputClass}
                    />
                  </div>

                  <p className="mt-1.5 text-[11px] text-white/35">
                    Enter your Bangladesh mobile number.
                  </p>
                </div>

                {/* Blood Group */}
                <div>
                  <label
                    htmlFor="bloodGroup"
                    className="mb-2 block text-xs font-semibold text-white/70"
                  >
                    Blood group <span className="text-red-400">*</span>
                  </label>

                  <div className="relative">
                    <Droplets className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-red-400" />

                    <select
                      id="bloodGroup"
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value)}
                      required
                      className={selectClass}
                    >
                      <option value="" disabled>
                        Select your blood group
                      </option>

                      {bloodGroups.map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  </div>
                </div>

                {/* District and Upazila */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="district"
                      className="mb-2 block text-xs font-semibold text-white/70"
                    >
                      District <span className="text-red-400">*</span>
                    </label>

                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-red-400" />

                      <select
                        id="district"
                        value={district}
                        onChange={(e) =>
                          handleDistrictChange(e.target.value)
                        }
                        required
                        disabled={isLocationLoading}
                        className={selectClass}
                      >
                        <option value="" disabled>
                          {isLocationLoading
                            ? "Loading districts..."
                            : "Select district"}
                        </option>

                        {districts.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>

                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="upazila"
                      className="mb-2 block text-xs font-semibold text-white/70"
                    >
                      Upazila / Thana{" "}
                      <span className="text-red-400">*</span>
                    </label>

                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-red-400" />

                      <select
                        id="upazila"
                        value={upazila}
                        onChange={(e) => setUpazila(e.target.value)}
                        disabled={
                          !district ||
                          isLocationLoading ||
                          upazilaOptions.length === 0
                        }
                        required
                        className={selectClass}
                      >
                        <option value="" disabled>
                          {!district
                            ? "First select district"
                            : isLocationLoading
                              ? "Loading..."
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

                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                    </div>
                  </div>
                </div>

                {locationError && (
                  <p className="text-xs text-red-300">{locationError}</p>
                )}

                {/* Password Fields */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="password"
                      className="mb-2 block text-xs font-semibold text-white/70"
                    >
                      Password <span className="text-red-400">*</span>
                    </label>

                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />

                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        className={`${inputClass} pr-11`}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-white"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-2 block text-xs font-semibold text-white/70"
                    >
                      Confirm password{" "}
                      <span className="text-red-400">*</span>
                    </label>

                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />

                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) =>
                          setConfirmPassword(e.target.value)
                        }
                        placeholder="Re-enter password"
                        required
                        autoComplete="new-password"
                        className={`${inputClass} pr-11`}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-white"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isLoading || isLocationLoading}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-red-600 via-rose-600 to-red-600 py-4 text-sm font-bold text-white shadow-[0_10px_30px_rgba(225,29,72,0.3)] transition hover:-translate-y-0.5 hover:shadow-[0_15px_35px_rgba(225,29,72,0.4)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      {isUploading
                        ? "Uploading profile picture..."
                        : "Creating account..."}
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 pt-1 text-center text-xs text-white/35">
                  <ShieldCheck className="h-4 w-4 text-emerald-400/70" />
                  Your information is protected and secure.
                </div>
              </form>

              <p className="mt-7 text-center text-xs text-white/35">
                By creating an account, you agree to use BloodLink
                responsibly and help build a trusted donor community.
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}