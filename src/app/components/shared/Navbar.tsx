
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Search,
  Droplets,
  Wallet,
  Info,
  
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

type User = {
  name: string;
  email: string;
  image?: string | null;
  role?: "donor" | "volunteer" | "admin";
};

function UserAvatar({
  user,
  size = 40,
}: {
  user: User;
  size?: number;
}) {
  return (
    <div
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white/40 bg-red-500/20 font-bold text-white shadow-sm"
      style={{ width: size, height: size }}
    >
      {user.image ? (
        <Image
          src={user.image}
          alt={user.name || "User"}
          width={size}
          height={size}
          unoptimized
          className="h-full w-full object-cover"
        />
      ) : (
        (user.name || "U").charAt(0).toUpperCase()
      )}
    </div>
  );
}

export default function Navbar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as User | undefined;

  const isDashboard = pathname.startsWith("/dashboard");

  const dashboardURL =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "volunteer"
        ? "/dashboard/volunteer"
        : "/dashboard";

  // NAVIGATION LINKS
  const navLinks = [
   
    {
      label: "Find a Donor",
      href: "/search-donors",
      icon: Search,
    },
    {
      label: "Donation Requests",
      href: "/donation-requests",
      icon: Droplets,
    },
    {
      label: "Funding",
      href: "/funding",
      icon: Wallet,
    },
    {
      label: "About Us",
      href: "/about",
      icon: Info,
    },
  ];

  // ACTIVE LINK STYLE
  const getNavLinkClass = (href: string) => {
    const isActive =
      href === "/"
        ? pathname === "/"
        : pathname === href || pathname.startsWith(`${href}/`);

    return `flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 ${
      isActive
        ? "bg-white/15 text-white shadow-inner"
        : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;
  };

  // CLOSE DROPDOWN ON OUTSIDE CLICK AND ESCAPE
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDropdownOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const closeMenus = () => {
    setMobileOpen(false);
    setDropdownOpen(false);
  };

  // LOGOUT
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error("Logout failed");
      }

      closeMenus();

      toast.success("Logged out successfully!");

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Navbar logout error:", error);

      toast.error("Logout failed. Please try again.");
      setLoggingOut(false);
    }
  };

  // HIDE PUBLIC NAVBAR ON DASHBOARD
  if (isDashboard) return null;

  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full border-b border-white/10 bg-[#160910]/35 px-3 pb-3 pt-3 shadow-[0_8px_32px_rgba(0,0,0,0.18)] backdrop-blur-2xl backdrop-saturate-150 sm:px-5 lg:px-8">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-1 sm:px-2">

        {/* LOGO */}
        <Link
          href="/"
          onClick={closeMenus}
          className="group flex shrink-0 items-center gap-2.5"
        >
          <Image
            src="/bloodlink-logo.png"
            alt="BloodLink"
            width={42}
            height={42}
            priority
            className="h-10 w-10 object-contain transition-transform duration-300 group-hover:scale-110"
          />

          <span className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Blood<span className="text-red-400">Link</span>
            <span className="ml-1 text-red-400">.</span>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-0 xl:flex">
          {navLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenus}
                className={getNavLinkClass(item.href)}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* DESKTOP AUTHENTICATION */}
        <div className="hidden shrink-0 items-center xl:flex">
          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-xl bg-white/10" />
          ) : !user ? (
            <Link
              href="/login"
              onClick={closeMenus}
              className="group flex items-center gap-2 rounded-xl bg-linear-to-r from-red-600 to-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-red-700 hover:to-rose-700"
            >
              Login
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                aria-expanded={dropdownOpen}
                className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 p-1.5 pr-3 text-white shadow-sm backdrop-blur-xl transition-all duration-300 hover:border-white/40 hover:bg-white/20"
              >
                <UserAvatar user={user} size={36} />

                <span className="max-w-28 truncate text-sm font-bold text-white">
                  {user.name}
                </span>

                <ChevronDown
                  size={16}
                  className={`text-white/70 transition-transform duration-300 ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-14 z-60 w-64 origin-top-right rounded-2xl border border-white/20 bg-slate-950/95 p-2 shadow-xl backdrop-blur-2xl">
                  <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-3">
                    <UserAvatar user={user} size={42} />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-white/60">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="my-2 h-px bg-white/10" />

                  <Link
                    href={dashboardURL}
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    disabled={loggingOut}
                    onClick={handleLogout}
                    className="relative z-10 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LogOut size={18} />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white shadow-sm backdrop-blur-xl transition hover:bg-white/20 xl:hidden"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* MOBILE NAVIGATION */}
      {mobileOpen && (
        <div className="mx-auto mt-3 max-h-[calc(100vh-90px)] max-w-7xl overflow-y-auto rounded-2xl border border-white/20 bg-slate-950/95 p-3 shadow-xl backdrop-blur-2xl xl:hidden">
          <div className="flex flex-col gap-1">

            {/* MOBILE NAV LINKS */}
            {navLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  className={getNavLinkClass(item.href)}
                >
                  <Icon size={17} />
                  {item.label}
                </Link>
              );
            })}

            <div className="my-2 h-px bg-white/15" />

            {/* MOBILE AUTHENTICATION */}
            {isPending ? (
              <div className="my-2 h-10 animate-pulse rounded-xl bg-white/10" />
            ) : user ? (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
                  <UserAvatar user={user} size={42} />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-white/60">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Link
                  href={dashboardURL}
                  onClick={closeMenus}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="relative z-10 flex items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LogOut size={18} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={closeMenus}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-red-600 to-rose-600 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:from-red-700 hover:to-rose-700"
              >
                Login →
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
