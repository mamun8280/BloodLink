
"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  LayoutDashboard,
  UserRound,
  ClipboardList,
  PlusCircle,
  Users,
  Wallet,
  LogOut,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

type UserRole = "donor" | "volunteer" | "admin";

type MenuItem = {
  title: string;
  url: string;
  icon: React.ElementType;
};

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const { setOpenMobile } = useSidebar();

  const { data: session, isPending } = authClient.useSession();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        image?: string | null;
        role?: UserRole;
      }
    | undefined;

  const role: UserRole = user?.role || "donor";

  const displayName = user?.name || "BloodLink User";

  // Role-based Dashboard URL
  const dashboardURL =
    role === "admin"
      ? "/dashboard/admin"
      : role === "volunteer"
        ? "/dashboard/volunteer"
        : "/dashboard";

  // Common links
  const commonLinks: MenuItem[] = [
    {
      title: "Overview",
      url: dashboardURL,
      icon: LayoutDashboard,
    },
    {
      title: "My Profile",
      url: "/dashboard/profile",
      icon: UserRound,
    },
  ];

  // Donor links
  const donorLinks: MenuItem[] = [
    {
      title: "My Donation Requests",
      url: "/dashboard/my-donation-requests",
      icon: ClipboardList,
    },
    {
      title: "Create Donation Request",
      url: "/dashboard/create-donation-request",
      icon: PlusCircle,
    },
  ];

  // Volunteer links
  const volunteerLinks: MenuItem[] = [
    {
      title: "All Donation Requests",
      url: "/dashboard/volunteer/all-blood-donation-request",
      icon: ClipboardList,
    },
  ];

  // Admin links
  const adminLinks: MenuItem[] = [
    {
      title: "All Users",
      url: "/dashboard/admin/all-users",
      icon: Users,
    },
    {
      title: "All Donation Requests",
      url: "/dashboard/admin/all-blood-donation-request",
      icon: ClipboardList,
    },
  ];

  const roleLinks =
    role === "admin"
      ? adminLinks
      : role === "volunteer"
        ? volunteerLinks
        : donorLinks;

  const navigateTo = (url: string) => {
    setOpenMobile(false);
    router.push(url);
  };

  // Logout
  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error("Logout failed");
      }

      setOpenMobile(false);

      toast.success("Logged out successfully");

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Sidebar logout error:", error);

      toast.error("Logout failed. Please try again.");

      setIsLoggingOut(false);
    }
  };

  // Active route
  const isActive = (url: string) => {
    if (url === "/dashboard") {
      return pathname === "/dashboard";
    }

    return pathname === url || pathname.startsWith(`${url}/`);
  };

  const menuButtonClass = [
    "relative flex h-11 min-h-11 w-full min-w-0",
    "items-center justify-start gap-3",
    "overflow-hidden rounded-xl",
    "border border-transparent",
    "px-3 py-0",
    "text-left leading-normal",
    "text-white/60",
    "transition-colors duration-200",
    "hover:bg-white/[0.08] hover:text-white",
    "group-data-[collapsible=icon]:!mx-auto",
    "group-data-[collapsible=icon]:!size-10",
    "group-data-[collapsible=icon]:!min-h-10",
    "group-data-[collapsible=icon]:!justify-center",
    "group-data-[collapsible=icon]:!gap-0",
    "group-data-[collapsible=icon]:!px-0",
    "data-[active=true]:border-red-400/20",
    "data-[active=true]:bg-gradient-to-r",
    "data-[active=true]:from-red-600/25",
    "data-[active=true]:via-rose-600/15",
    "data-[active=true]:to-transparent",
    "data-[active=true]:font-semibold",
    "data-[active=true]:text-rose-300",
    "data-[active=true]:shadow-[0_5px_20px_rgba(225,29,72,0.10)]",
  ].join(" ");

  const renderMenuItems = (items: MenuItem[]) =>
    items.map((item) => {
      const Icon = item.icon;

      return (
        <SidebarMenuItem
          key={item.url}
          className="min-w-0 overflow-hidden"
        >
          <SidebarMenuButton
            isActive={isActive(item.url)}
            tooltip={item.title}
            onClick={() => navigateTo(item.url)}
            className={menuButtonClass}
          >
            <Icon className="size-4.5 shrink-0" />

            <span className="min-w-0 truncate leading-normal group-data-[collapsible=icon]:hidden">
              {item.title}
            </span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      );
    });

  return (
    <Sidebar
      collapsible="icon"
      className="overflow-hidden border-r border-white/10 bg-[#160910]/90 text-white shadow-[10px_0_50px_rgba(0,0,0,0.18)] backdrop-blur-3xl [--sidebar:rgba(29,11,21,0.88)] [--sidebar-foreground:#FFF5F7] [--sidebar-primary:#DC2626] [--sidebar-primary-foreground:#FFFFFF] [--sidebar-accent:rgba(255,255,255,0.08)] [--sidebar-accent-foreground:#FFF5F7] [--sidebar-border:rgba(255,255,255,0.10)] [--sidebar-ring:#F43F5E]"
    >
      {/* Brand */}
      <SidebarHeader className="min-w-0 overflow-hidden border-b border-white/10 px-4 py-5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <Link
          href="/"
          onClick={() => setOpenMobile(false)}
          className="flex w-full min-w-0 items-center gap-3 overflow-hidden group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
        >
          <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-red-300/30 bg-linear-to-br from-red-500 to-rose-700 text-white shadow-lg shadow-red-500/25 group-data-[collapsible=icon]:size-9">
            <Heart className="size-5 shrink-0 fill-current" />
          </div>

          <div className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-xl font-black tracking-tight text-white">
              Blood<span className="text-red-400">Link</span>.
            </span>

            <span className="mt-1 truncate text-[9px] font-medium tracking-[2px] text-white/40">
              SAVE LIVES TOGETHER
            </span>
          </div>
        </Link>
      </SidebarHeader>

      {/* User Profile */}
      <div className="mx-3 mt-5 min-w-0 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.07] p-3 shadow-lg shadow-black/10 backdrop-blur-2xl group-data-[collapsible=icon]:mx-1.5 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1.5">
        <div className="flex min-w-0 items-center gap-3 overflow-hidden group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0">
          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-red-400/30 bg-linear-to-br from-red-600 to-rose-600 text-sm font-bold text-white group-data-[collapsible=icon]:size-8">
            {user?.image ? (
              <Image
                src={user.image}
                alt={displayName}
                width={40}
                height={40}
                unoptimized
                className="size-full object-cover"
              />
            ) : (
              displayName.charAt(0).toUpperCase()
            )}
          </div>

          <div className="min-w-0 flex-1 overflow-hidden group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold text-white">
              {isPending ? "Loading..." : displayName}
            </p>

            <p className="mt-1 truncate text-[11px] capitalize text-rose-300">
              {role === "admin"
                ? "Administrator"
                : role === "volunteer"
                  ? "Volunteer"
                  : "Blood Donor"}
            </p>
          </div>

          <span className="size-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.7)] group-data-[collapsible=icon]:hidden" />
        </div>
      </div>

      {/* Navigation */}
      <SidebarContent className="min-w-0 overflow-x-hidden overflow-y-auto px-3 py-5 group-data-[collapsible=icon]:px-1.5">
        <SidebarGroup className="min-w-0 overflow-hidden px-0">
          <SidebarGroupLabel className="mb-2 min-w-0 px-3 text-[10px] font-bold uppercase tracking-[0.25em] text-white/30 group-data-[collapsible=icon]:hidden">
            Dashboard
          </SidebarGroupLabel>

          <SidebarMenu className="min-w-0 gap-1.5 overflow-hidden">
            {renderMenuItems(commonLinks)}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup className="min-w-0 overflow-hidden px-0">
          <SidebarGroupLabel className="mb-2 min-w-0 px-3 text-[10px] font-bold uppercase tracking-[0.25em] text-white/30 group-data-[collapsible=icon]:hidden">
            {role === "admin"
              ? "Administration"
              : role === "volunteer"
                ? "Volunteer"
                : "Donor Menu"}
          </SidebarGroupLabel>

          <SidebarMenu className="min-w-0 gap-1.5 overflow-hidden">
            {renderMenuItems(roleLinks)}
          </SidebarMenu>
        </SidebarGroup>

        {/* Other */}
        <SidebarGroup className="min-w-0 overflow-hidden px-0">
          <SidebarGroupLabel className="mb-2 min-w-0 px-3 text-[10px] font-bold uppercase tracking-[0.25em] text-white/30 group-data-[collapsible=icon]:hidden">
            Other
          </SidebarGroupLabel>

          <SidebarMenu className="min-w-0 gap-1.5 overflow-hidden">
            <SidebarMenuItem className="min-w-0 overflow-hidden">
              <SidebarMenuButton
                isActive={isActive("/dashboard/funding")}
                tooltip={
                  role === "admin"
                    ? "Funding Management"
                    : role === "volunteer"
                      ? "Total Funding"
                      : "Funding"
                }
                onClick={() => navigateTo("/dashboard/funding")}
                className={menuButtonClass}
              >
                <Wallet className="size-4.5 shrink-0" />

                <span className="min-w-0 truncate leading-normal group-data-[collapsible=icon]:hidden">
                  {role === "admin"
                    ? "Funding Management"
                    : role === "volunteer"
                      ? "Total Funding"
                      : "Funding"}
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="min-w-0 overflow-hidden border-t border-white/10 p-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-1.5">
        <div className="relative z-10 min-w-0 w-full overflow-hidden rounded-2xl border border-white/15 bg-white/6 p-3 backdrop-blur-2xl group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:w-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1.5">
          <div className="mb-3 flex min-w-0 items-center gap-2 overflow-hidden group-data-[collapsible=icon]:mb-0 group-data-[collapsible=icon]:justify-center">
            <Heart className="size-4 shrink-0 fill-red-400/20 text-red-400" />

            <span className="min-w-0 truncate text-xs font-semibold text-white/85 group-data-[collapsible=icon]:hidden">
              Every Drop Matters
            </span>
          </div>

          <p className="mb-3 text-[11px] leading-relaxed text-white/40 group-data-[collapsible=icon]:hidden">
            Your donation can give someone another chance at life.
          </p>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title="Logout"
            aria-label="Logout"
            className="relative z-20 flex h-10 w-full min-w-0 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-2.5 text-xs font-semibold text-rose-300 transition hover:border-red-400/40 hover:bg-red-500/20 disabled:cursor-wait disabled:opacity-50 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:px-0"
          >
            <LogOut className="size-4 shrink-0" />

            <span className="min-w-0 truncate group-data-[collapsible=icon]:hidden">
              {isLoggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
