
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Search,
  Droplets,
} from "lucide-react";

type User = {
  name: string;
  email: string;
  avatar?: string;
};

type NavbarProps = {
  user?: User | null;
  onLogout?: () => void;
};

const navLinkClass =
  "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white/90 transition-all duration-300 hover:bg-white/10 hover:text-white";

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
      {user.avatar ? (
        <Image
          src={user.avatar}
          alt={user.name}
          width={size}
          height={size}
          className="h-full w-full object-cover"
        />
      ) : (
        user.name.charAt(0).toUpperCase()
      )}
    </div>
  );
}

export default function Navbar({
  user = null,
  onLogout,
}: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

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

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 lg:px-8">
      <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/20 bg-white/[0.07] px-4 py-3 shadow-[0_8px_32px_rgba(0,0,0,0.18)] backdrop-blur-2xl backdrop-saturate-150 sm:px-6">

        {/* Logo */}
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

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 lg:flex">
          <Link
            href="/search-donors"
            onClick={closeMenus}
            className={navLinkClass}
          >
            <Search size={16} />
            Find a Donor
          </Link>

          <Link
            href="/donation-requests"
            onClick={closeMenus}
            className={navLinkClass}
          >
            <Droplets size={17} />
            Donation Requests
          </Link>

          {user && (
            <Link
              href="/funding"
              onClick={closeMenus}
              className={navLinkClass}
            >
              Funding
            </Link>
          )}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center lg:flex">
          {!user ? (
            <Link
              href="/login"
              onClick={closeMenus}
              className="group flex items-center gap-2 rounded-xl bg-linear-to-r from-red-600 to-rose-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-red-700 hover:to-rose-700"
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
                onClick={() => setDropdownOpen(!dropdownOpen)}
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
                <div className="absolute right-0 top-14 w-64 origin-top-right rounded-2xl border border-white/20 bg-slate-950/80 p-2 shadow-xl backdrop-blur-2xl">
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
                    href="/dashboard"
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-white/90 transition hover:bg-white/10 hover:text-white"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      closeMenus();
                      onLogout?.();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white shadow-sm backdrop-blur-xl transition hover:bg-white/20 lg:hidden"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/20 bg-slate-950/80 p-3 shadow-xl backdrop-blur-2xl lg:hidden">
          <div className="flex flex-col gap-1">
            <Link
              href="/search-donors"
              onClick={closeMenus}
              className={navLinkClass}
            >
              <Search size={17} />
              Find a Donor
            </Link>

            <Link
              href="/donation-requests"
              onClick={closeMenus}
              className={navLinkClass}
            >
              <Droplets size={17} />
              Donation Requests
            </Link>

            {user ? (
              <>
                <Link
                  href="/funding"
                  onClick={closeMenus}
                  className={navLinkClass}
                >
                  Funding
                </Link>

                <div className="my-2 h-px bg-white/15" />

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
                  href="/dashboard"
                  onClick={closeMenus}
                  className={navLinkClass}
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    onLogout?.();
                  }}
                  className="flex items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                >
                  <LogOut size={18} />
                  Logout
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
