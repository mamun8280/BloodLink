
import Link from "next/link";

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

import { Heart } from "lucide-react";
import DashboardSidebar from "./components/DashboardSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#160910] text-white">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(225,29,72,0.18),transparent_40%),radial-gradient(ellipse_at_85%_75%,rgba(190,18,60,0.16),transparent_40%),linear-gradient(135deg,#160910,#24101B_50%,#190B13)]" />

        <div className="absolute -left-40 top-20 size-96 rounded-full bg-rose-600/10 blur-[130px]" />

        <div className="absolute -right-40 bottom-0 size-96 rounded-full bg-red-500/10 blur-[130px]" />
      </div>

      <SidebarProvider>
        <DashboardSidebar />

        <SidebarInset className="relative min-h-screen border-0 bg-transparent text-white">
          {/* Dashboard Topbar - Public Navbar নয় */}
          <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/10 bg-[#160910]/75 px-4 backdrop-blur-2xl sm:px-6 lg:h-14">
            {/* Desktop + Mobile Toggle */}
            <SidebarTrigger className="size-10 rounded-xl border border-white/15 bg-white/[0.07] text-white hover:bg-white/15 hover:text-rose-300" />

            {/* Mobile Project Name */}
            <Link
              href="/"
              className="flex items-center gap-2 lg:hidden"
            >
              <div className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-red-500 to-rose-700 shadow-lg shadow-red-500/20">
                <Heart className="size-5 fill-white text-white" />
              </div>

              <span className="text-lg font-black tracking-tight text-white">
                Blood<span className="text-red-400">Link</span>.
              </span>
            </Link>

            <span className="hidden text-sm font-semibold text-white/60 lg:block">
              Dashboard
            </span>
          </header>

          {/* Dashboard Content */}
          <main className="relative min-h-[calc(100vh-3.5rem)] px-4 pb-10 pt-6 sm:px-6 lg:px-8 lg:pt-8">
            <div className="mx-auto w-full max-w-7xl">
              {children}
            </div>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
