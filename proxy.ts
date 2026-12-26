
import { NextRequest, NextResponse } from "next/server";

type UserRole = "admin" | "donor" | "volunteer";

type AuthUser = {
  id: string;
  role?: string;
};

type SessionResponse = {
  user?: AuthUser;
  session?: {
    id: string;
  };
} | null;

// Safe callback URL: external website redirect বন্ধ রাখবে।
function getSafeCallbackURL(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return null;
  }

  return value;
}

// Role অনুযায়ী Dashboard URL
function getDashboardURL(role?: string): string {
  const normalizedRole = role?.toLowerCase();

  if (normalizedRole === "admin") {
    return "/dashboard/admin";
  }

  if (normalizedRole === "volunteer") {
    return "/dashboard/volunteer";
  }

  return "/dashboard";
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Public donation request listing.
  // কিন্তু /donation-requests/[id] private.
  if (pathname === "/donation-requests") {
    return NextResponse.next();
  }

  // Public authentication pages.
  const isAuthPage =
    pathname === "/login" || pathname === "/register";

  const isPrivatePage =
    pathname === "/funding" ||
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname.startsWith("/donation-requests/");

  // অন্য public route হলে সরাসরি যেতে দাও।
  if (!isAuthPage && !isPrivatePage) {
    return NextResponse.next();
  }

  // Better Auth session cookie.
  const cookie = request.headers.get("cookie");

  // Cookie না থাকলে login page-এ পাঠাও।
  if (!cookie) {
    if (isAuthPage) {
      return NextResponse.next();
    }

    const loginURL = new URL("/login", request.url);

    loginURL.searchParams.set(
      "callbackURL",
      `${pathname}${search}`
    );

    return NextResponse.redirect(loginURL);
  }

  let authData: SessionResponse = null;

  try {
    // Better Auth থেকে current session যাচাই।
    const response = await fetch(
      new URL("/api/auth/get-session", request.url),
      {
        method: "GET",
        headers: {
          cookie,
        },
        cache: "no-store",
      }
    );

    if (response.ok) {
      authData = await response.json();
    }
  } catch (error) {
    console.error("Session verification failed:", error);
  }

  const user = authData?.user;

  // Session নেই বা invalid হলে login-এ পাঠাও।
  if (!user) {
    if (isAuthPage) {
      return NextResponse.next();
    }

    const loginURL = new URL("/login", request.url);

    loginURL.searchParams.set(
      "callbackURL",
      `${pathname}${search}`
    );

    return NextResponse.redirect(loginURL);
  }

  const role = user.role?.toLowerCase();
  const dashboardURL = getDashboardURL(role);

  // Login করা user login/register page-এ গেলে
  // callback না থাকলে role অনুযায়ী dashboard-এ পাঠাও।
  if (isAuthPage) {
    const callbackURL = getSafeCallbackURL(
      request.nextUrl.searchParams.get("callbackURL")
    );

    const destination =
      callbackURL && callbackURL !== "/dashboard"
        ? callbackURL
        : dashboardURL;

    return NextResponse.redirect(
      new URL(destination, request.url)
    );
  }

  // /dashboard এ গেলে role অনুযায়ী নিজস্ব dashboard দেখাবে।
  if (pathname === "/dashboard") {
    return NextResponse.redirect(
      new URL(dashboardURL, request.url)
    );
  }

  // Admin-only routes.
  if (
    pathname === "/dashboard/admin" ||
    pathname.startsWith("/dashboard/admin/") ||
    pathname === "/dashboard/all-users"
  ) {
    if (role !== "admin") {
      return NextResponse.redirect(
        new URL(`${dashboardURL}?error=forbidden`, request.url)
      );
    }
  }

  // Volunteer-only dashboard.
  if (
    pathname === "/dashboard/volunteer" ||
    pathname.startsWith("/dashboard/volunteer/")
  ) {
    if (role !== "volunteer") {
      return NextResponse.redirect(
        new URL(`${dashboardURL}?error=forbidden`, request.url)
      );
    }
  }

  // Volunteer and Admin routes.
  if (
    pathname === "/dashboard/all-blood-donation-request"
  ) {
    if (role !== "admin" && role !== "volunteer") {
      return NextResponse.redirect(
        new URL(`${dashboardURL}?error=forbidden`, request.url)
      );
    }
  }

  // Donor-only routes.
  if (
    pathname === "/dashboard/my-donation-requests" ||
    pathname === "/dashboard/create-donation-request"
  ) {
    if (role !== "donor" && role !== "user") {
      return NextResponse.redirect(
        new URL(`${dashboardURL}?error=forbidden`, request.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/register",
    "/dashboard/:path*",
    "/funding",
    "/donation-requests/:path*",
  ],
};
