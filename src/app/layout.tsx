
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import Navbar from "./components/shared/Navbar";
import HeroBanner from "./components/home/HeroBanner";
import Chatbot from "./components/shared/Chatbot";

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
      <body className="antialiased">
        <Navbar />

        {/* Hero Banner - Only Home Page */}
        {/*
          Home page-এর HeroBanner এখন page-level এ render হবে।
        */}

        <main className="pt-24">{children}</main>

        <Chatbot />
      </body>
    </html>
  );
}
