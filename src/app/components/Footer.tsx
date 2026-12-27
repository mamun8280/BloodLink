
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, ArrowUpRight } from "lucide-react";

const footerLinks = [
  { label: "Find a Donor", href: "/search-donors" },
  { label: "Donation Requests", href: "/donation-requests" },
  { label: "Funding", href: "/funding" },
  { label: "About Us", href: "/about" },
];

export default function Footer() {
  const pathname = usePathname();

  // Dashboard-এর কোনো পেজে Footer দেখাবে না
  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="relative mt-20 overflow-hidden border-t border-rose-200/10 bg-[#16080D] text-white">
      <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8 lg:px-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          {/* Brand */}
          <div>
            <Link href="/" className="mb-5 inline-flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600">
                <Heart className="h-5 w-5 fill-white text-white" />
              </span>
              <span className="text-2xl font-bold tracking-tight">
                Blood<span className="text-rose-500">Link</span>
              </span>
            </Link>

            <p className="max-w-sm text-sm leading-7 text-rose-100/60">
              Connecting blood donors with people in need. Together, we can
              make a difference and help save lives.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-lg font-semibold">Quick Links</h3>

            <ul className="space-y-3">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-2 text-sm text-rose-100/60 transition hover:text-rose-400"
                  >
                    {link.label}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Mission */}
          <div>
            <h3 className="mb-5 text-lg font-semibold">Our Mission</h3>

            <p className="text-sm leading-7 text-rose-100/60">
              We aim to make finding blood donors easier by connecting donors
              and recipients through a simple and accessible platform.
            </p>

            <p className="mt-4 text-sm leading-7 text-rose-100/50">
              BloodLink is a platform connecting blood donors and recipients.
              It is not a blood bank or blood collection center.
            </p>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <p className="text-xs text-rose-100/40">
            © {new Date().getFullYear()} BloodLink. All rights reserved.
          </p>

          <p className="flex items-center justify-center gap-1.5 text-xs text-rose-100/40">
            Made with <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />{" "}
            to help save lives
          </p>
        </div>
      </div>
    </footer>
  );
}
