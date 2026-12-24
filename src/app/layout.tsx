
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import AppShell from "./components/shared/AppShell";
import Chatbot from "./components/shared/Chatbot";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BloodLink | Blood Donation Platform",
  description:
    "Connect blood donors with people in need. Donate blood, save lives.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen antialiased">
        <AppShell>{children}</AppShell>

        <Chatbot />

        <Toaster
          position="top-right"
          richColors
          closeButton
          duration={4000}
          theme="dark"
        />
      </body>
    </html>
  );
}
