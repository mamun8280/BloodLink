
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Droplets,
  PlusCircle,
  ClipboardList,
  Users,
  UserRound,
  LogOut,
  Menu,
  X,
  Search,
  Heart,
  HeartHandshake,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: string;
        status?: string;
      }
    | undefined;

  const role = user?.role?.toLowerCase() || "donor";
  const isAdmin = role === "admin";
  const isVolunteer = role === "volunteer";

  const navigation = [
    {
      title: "OVERVIEW",
      items: [
        {
          label: "Dashboard Home",
          href: "/dashboard",
          icon: LayoutDashboard,
          show: true,
        },
      ],
    },
    {
      title: "DONATION MANAGEMENT",
      items: [
        {
          label: "Create Donation Request",
          href: "/dashboard/create-donation-request",
          icon: PlusCircle,
          show: !isVolunteer,
        },
        {
          label: "My Donation Requests",
          href: "/dashboard/my-donation-requests",
          icon: ClipboardList,
          show: !isVolunteer,
        },
        {
          label: "All Donation Requests",
          href: "/dashboard/all-blood-donation-request",
          icon: Droplets,
          show: isAdmin || isVolunteer,
        },
        {
          label: "Search Donors",
          href: "/search-donors",
          icon: Search,
          show: true,
        },
      ],
    },
    {
      title: "ACCOUNT",
      items: [
        {
          label: "My Profile",
          href: "/dashboard/profile",
          icon: UserRound,
          show: true,
        },
        {
          label: "Funding",
          href: "/funding",
          icon: HeartHandshake,
          show: true,
        },
        {
          label: "All Users",
          href: "/dashboard/all-users",
          icon: Users,
          show: isAdmin,
        },
      ],
    },
  ];

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  if (isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#10090c]">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-4 border-red-500/20 border-t-red-500" />
          <p className="mt-4 text-sm text-white/50">
            Loading BloodLink...
          </p>
        </div>
      </div>
    );
  }

  if (!session?.user || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#10090c] px-5">
        <div className="text-center">
          <Heart className="mx-auto h-12 w-12 text-red-500" />
          <h2 className="mt-4 text-xl font-bold text-white">
            Authentication Required
          </h2>
          <p className="mt-2 text-sm text-white/50">
            Please login to access your dashboard.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-500"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#10090c] text-white">
      {/* Background glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-red-700/10 blur-[130px]" />
        <div className="absolute -right-40 top-60 h-96 w-96 rounded-full bg-rose-600/10 blur-[130px]" />
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-white/[0.08] bg-[#160d11]/95 shadow-2xl shadow-black/30 backdrop-blur-2xl transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/[0.08] px-6">
          <Link
            href="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-700 shadow-lg shadow-red-900/30">
              <Heart className="h-5 w-5 fill-white text-white" />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Blood<span className="text-red-500">Link</span>
              </h1>
              <p className="text-[9px] tracking-[2px] text-white/40">
                SAVE LIVES TOGETHER
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-white/50 hover:bg-white/10 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* User card */}
        <div className="mx-4 mt-5 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4">
          <div className="flex items-center gap-3">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-2 border-red-500/40 bg-red-950">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name || "User"}
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-bold text-red-300">
                  {user.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {user.name || "BloodLink User"}
              </p>
              <p className="mt-1 text-xs capitalize text-red-400">
                {role === "admin"
                  ? "Administrator"
                  : role === "volunteer"
                    ? "Volunteer"
                    : "Blood Donor"}
              </p>
            </div>

            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                user.status === "blocked"
                  ? "bg-red-500"
                  : "bg-emerald-400"
              }`}
            />
          </div>
        </div>

        {/* Navigation links */}
        <nav className="mt-7 flex-1 space-y-7 overflow-y-auto px-4 pb-5">
          {navigation.map((section) => {
            const visibleItems = section.items.filter(
              (item) => item.show
            );

            if (visibleItems.length === 0) return null;

            return (
              <div key={section.title}>
                <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-white/30">
                  {section.title}
                </p>

                <div className="space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.href === "/dashboard"
                        ? pathname === "/dashboard"
                        : pathname === item.href ||
                          pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition-all ${
                          active
                            ? "border border-red-500/20 bg-gradient-to-r from-red-600/20 to-red-600/5 text-red-400"
                            : "text-white/55 hover:bg-white/[0.06] hover:text-white"
                        }`}
                      >
                        <Icon
                          size={18}
                          className={
                            active
                              ? "text-red-400"
                              : "text-white/40 group-hover:text-red-400"
                          }
                        />
                        <span className="flex-1">{item.label}</span>
                        {active && (
                          <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Sidebar footer */}
        <div className="shrink-0 border-t border-white/[0.08] p-4">
          <div className="mb-4 rounded-xl bg-gradient-to-br from-red-950/60 to-rose-950/30 p-4">
            <ShieldCheck className="mb-2 h-5 w-5 text-red-400" />
            <p className="text-xs font-semibold text-white">
              Every Drop Matters
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-white/45">
              Your donation can give someone another chance at life.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/50 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
          >
            <LogOut size={18} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main content - no top navbar */}
      <main className="relative min-h-screen lg:pl-[280px]">
        {/* Mobile sidebar button */}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open dashboard sidebar"
          className="fixed left-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#211219]/90 text-white shadow-lg backdrop-blur-xl hover:border-red-500/40 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="relative min-h-screen px-5 pb-10 pt-20 sm:px-8 lg:px-10 lg:pt-10">
          {children}
        </div>
      </main>
    </div>
  );
}
