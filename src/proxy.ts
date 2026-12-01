
import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSession,
} from "./lib/auth/admin-session";

const AUTH_ENDPOINTS = new Set([
  "/api/admin/auth/login",
  "/api/admin/auth/logout",
]);

/**
 * Validate request origin safely behind Render's reverse proxy.
 *
 * Supports:
 * - Render production deployment
 * - Local development
 * - Custom production domains through ADMIN_ALLOWED_ORIGINS
 */
function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");

  if (!origin) {
    return false;
  }

  try {
    const originUrl = new URL(origin);

    if (!["http:", "https:"].includes(originUrl.protocol)) {
      return false;
    }

    const allowedOrigins = new Set<string>();

    // Explicit production origins configured in Render.
    const configuredOrigins =
      process.env.ADMIN_ALLOWED_ORIGINS?.split(",") ?? [];

    for (const value of configuredOrigins) {
      const trimmed = value.trim();

      if (!trimmed) continue;

      try {
        allowedOrigins.add(new URL(trimmed).origin);
      } catch {
        // Ignore invalid configured origins.
      }
    }

    // Render reverse proxy headers.
    const forwardedHost = request.headers
      .get("x-forwarded-host")
      ?.split(",")[0]
      ?.trim();

    const forwardedProto = request.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim();

    // Standard host header.
    const host = request.headers.get("host");

    const hosts = new Set(
      [forwardedHost, host].filter(
        (value): value is string => Boolean(value)
      )
    );

    const protocols = new Set(
      [
        forwardedProto,
        request.nextUrl.protocol.replace(":", ""),
      ].filter((value): value is string => Boolean(value))
    );

    // Allow only the exact host and protocol combination.
    for (const allowedHost of hosts) {
      for (const protocol of protocols) {
        if (!["http", "https"].includes(protocol)) continue;

        allowedOrigins.add(`${protocol}://${allowedHost}`);
      }
    }

    return allowedOrigins.has(originUrl.origin);
  } catch {
    return false;
  }
}

function isAdminApiRequest(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Login and logout are public authentication endpoints.
  if (AUTH_ENDPOINTS.has(pathname)) {
    return false;
  }

  if (pathname === "/api/home-sections") {
    return true;
  }

  // Allow public contact form submission.
  if (
    pathname === "/api/contact-enquiries" &&
    request.method === "POST"
  ) {
    return false;
  }

  // Protect write operations.
  if (
    request.method !== "GET" &&
    request.method !== "HEAD"
  ) {
    return true;
  }

  if (searchParams.get("admin") === "true") {
    return true;
  }

  return (
    pathname.startsWith("/api/contact-enquiries") ||
    pathname.startsWith("/api/imageupload") ||
    pathname === "/api/offices/seed"
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage =
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  const isLoginPage = pathname === "/admin/login";

  const isApi = pathname.startsWith("/api/");

  const isUnsafeApiMethod = ![
    "GET",
    "HEAD",
    "OPTIONS",
  ].includes(request.method);

  const isPublicContactSubmission =
    pathname === "/api/contact-enquiries" &&
    request.method === "POST";

  // Protect unsafe API requests against cross-origin requests.
  if (
    isApi &&
    isUnsafeApiMethod &&
    !isPublicContactSubmission &&
    !isSameOriginRequest(request)
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Request origin is not allowed.",
      },
      { status: 403 }
    );
  }

  // Continue normally for public pages and public APIs.
  if (
    !isAdminPage &&
    !(isApi && isAdminApiRequest(request))
  ) {
    return NextResponse.next();
  }

  // Verify admin session.
  const authenticated = await verifyAdminSession(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value
  );

  // Login page should remain accessible without a session.
  if (isLoginPage) {
    return authenticated
      ? NextResponse.redirect(
          new URL("/admin", request.url)
        )
      : NextResponse.next();
  }

  // Authenticated admin can continue.
  if (authenticated) {
    return NextResponse.next();
  }

  // API requests receive JSON instead of a redirect.
  if (isApi) {
    return NextResponse.json(
      {
        success: false,
        message: "Admin authentication required.",
      },
      { status: 401 }
    );
  }

  // Redirect unauthenticated users to admin login.
  const loginUrl = new URL("/admin/login", request.url);

  loginUrl.searchParams.set(
    "next",
    `${pathname}${request.nextUrl.search}`
  );

  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/:path*",
  ],
};
