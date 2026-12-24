
"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/app/components/shared/Navbar";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isDashboard =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/");

  return (
    <>
      {!isDashboard && <Navbar />}

      <main className={isDashboard ? "min-h-screen" : "pt-19"}>
        {children}
      </main>
    </>
  );
}
