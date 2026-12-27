
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Droplets,
  ShieldCheck,
  Users,
  HeartHandshake,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

type UserRole = "admin" | "donor" | "volunteer";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    setIsLoading(true);

    try {
      // Step 1: Login
      const { error: loginError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (loginError) {
        toast.error(loginError.message || "Invalid email or password.");
        return;
      }

      // Step 2: Get authenticated session
      const { data: sessionData, error: sessionError } =
        await authClient.getSession();

      if (sessionError || !sessionData?.user) {
        toast.error("Unable to load your account. Please try again.");
        return;
      }

      // Step 3: Get role from session
      const role = (sessionData.user as { role?: UserRole }).role;

      // Step 4: Role-based dashboard redirect
      let dashboardURL = "/dashboard";

      if (role === "admin") {
        dashboardURL = "/dashboard/admin";
      } else if (role === "volunteer") {
        dashboardURL = "/dashboard/volunteer";
      } else if (role === "donor") {
        dashboardURL = "/dashboard";
      } else {
        toast.error("Your account role is invalid. Please contact support.");

        await authClient.signOut();
        return;
      }

      toast.success("Login successful! Welcome to BloodLink.");

      // Step 5: Navigate using Next.js router
      router.push(dashboardURL);
      router.refresh();
    } catch (error) {
      console.error("Login error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="relative isolate flex min-h-[calc(100svh-76px)] items-center justify-center overflow-hidden bg-[#160910] px-4 py-12 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_15%_20%,rgba(225,29,72,0.35),transparent_40%),radial-gradient(ellipse_at_85%_75%,rgba(190,18,60,0.3),transparent_40%),linear-gradient(135deg,#160910,#3b1020_50%,#190b13)]" />

      <div className="absolute -left-32 top-10 -z-10 h-96 w-96 rounded-full bg-rose-600/20 blur-[120px]" />
      <div className="absolute -right-32 bottom-0 -z-10 h-96 w-96 rounded-full bg-red-500/20 blur-[120px]" />

      <div className="absolute left-[8%] top-[25%] -z-10 h-3 w-3 rounded-full bg-red-400 shadow-[0_0_25px_8px_rgba(248,113,113,0.4)]" />
      <div className="absolute right-[12%] top-[35%] -z-10 h-2 w-2 rounded-full bg-rose-300 shadow-[0_0_25px_8px_rgba(251,113,133,0.4)]" />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Left Section */}
        <section className="hidden space-y-8 text-white lg:block">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.07] px-5 py-3 backdrop-blur-xl">
            <Heart size={19} fill="currentColor" className="text-red-400" />
            <span className="text-sm font-medium text-white/80">
              Together, we can save lives.
            </span>
          </div>

          <div className="space-y-5">
            <p className="text-sm font-bold uppercase tracking-[0.35em] text-red-400">
              Welcome to BloodLink
            </p>

            <h1 className="text-5xl font-black leading-[1.15] tracking-tight xl:text-6xl">
              Every Drop
              <br />
              <span className="bg-linear-to-r from-red-400 via-rose-400 to-pink-300 bg-clip-text text-transparent">
                Matters.
              </span>
              <br />
              Every Life Counts.
            </h1>

            <p className="max-w-md text-base leading-8 text-white/60">
              Be someone&apos;s reason to smile. Connect with blood donors,
              support people in need, and make a difference in your community.
            </p>
          </div>

          <div className="grid max-w-lg grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/6 p-5 backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white/10">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-red-500/20 text-red-400">
                <Droplets size={23} />
              </div>
              <h3 className="font-bold text-white">Find Donors</h3>
              <p className="mt-1 text-xs leading-5 text-white/50">
                Find compatible blood donors near you.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/6 p-5 backdrop-blur-xl transition hover:-translate-y-1 hover:bg-white/10">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300">
                <HeartHandshake size={23} />
              </div>
              <h3 className="font-bold text-white">Save Lives</h3>
              <p className="mt-1 text-xs leading-5 text-white/50">
                Help patients get blood when they need it.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 border-t border-white/10 pt-6">
            <div className="flex -space-x-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#27101b] bg-red-500">
                <Users size={18} />
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#27101b] bg-rose-500">
                <Heart size={18} />
              </div>
            </div>

            <p className="text-sm text-white/60">
              <span className="font-bold text-white">One community.</span>
              <br />
              One mission. Saving lives.
            </p>
          </div>
        </section>

        {/* Login Card */}
        <section className="mx-auto w-full max-w-md">
          <div className="relative overflow-hidden rounded-[30px] border border-white/20 bg-white/9 p-7 shadow-[0_30px_100px_rgba(0,0,0,0.4)] backdrop-blur-3xl sm:p-10">
            <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-white/80 to-transparent" />
            <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-red-500/15 blur-3xl" />

            <Link
              href="/"
              className="relative mb-9 flex items-center justify-center gap-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-red-300/30 bg-linear-to-br from-red-500 to-rose-700 text-white shadow-lg shadow-red-500/30">
                <Heart size={25} fill="currentColor" />
              </div>

              <span className="text-3xl font-black tracking-tight text-white">
                Blood<span className="text-red-400">Link</span>.
              </span>
            </Link>

            <div className="relative mb-8 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-400/20 bg-red-500/15 text-red-300">
                <Droplets size={27} />
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-white">
                Welcome Back!
              </h2>

              <p className="mt-2 text-sm leading-6 text-white/50">
                Sign in to continue your life-saving journey.
              </p>
            </div>

            <form onSubmit={handleLogin} className="relative space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-white/85"
                >
                  Email Address
                </label>

                <div className="group relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 transition group-focus-within:text-red-400"
                  />

                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.07] py-4 pl-12 pr-4 text-sm text-white outline-none backdrop-blur-xl transition placeholder:text-white/30 hover:border-white/25 focus:border-red-400/70 focus:bg-white/11 focus:ring-4 focus:ring-red-500/10"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-white/85"
                >
                  Password
                </label>

                <div className="group relative">
                  <Lock
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 transition group-focus-within:text-red-400"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.07] py-4 pl-12 pr-12 text-sm text-white outline-none backdrop-blur-xl transition placeholder:text-white/30 hover:border-white/25 focus:border-red-400/70 focus:bg-white/11 focus:ring-4 focus:ring-red-500/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-red-400"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-linear-to-r from-red-600 via-rose-600 to-red-600 py-4 font-bold text-white shadow-[0_10px_30px_rgba(225,29,72,0.3)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_15px_35px_rgba(225,29,72,0.4)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight
                      size={19}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            <div className="relative mt-7 text-center">
              <p className="text-sm text-white/50">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-bold text-red-400 transition hover:text-red-300"
                >
                  Create Account
                </Link>
              </p>
            </div>

            <div className="relative mt-8 flex items-center justify-center gap-2 border-t border-white/10 pt-6 text-xs text-white/40">
              <ShieldCheck size={17} className="text-emerald-400" />
              Secure authentication powered by BloodLink
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-white/35">
            Together, we can save lives.{" "}
            <span className="text-red-400">♥</span>
          </p>
        </section>
      </div>
    </main>
  );
}
