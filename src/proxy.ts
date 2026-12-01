import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "./lib/auth/admin-session";

const AUTH_ENDPOINTS = new Set(["/api/admin/auth/login", "/api/admin/auth/logout"]);

function isAdminApiRequest(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (AUTH_ENDPOINTS.has(pathname)) return false;
  if (pathname === "/api/home-sections") return true;
  // This endpoint also accepts public website contact form submissions.
  if (pathname === "/api/contact-enquiries" && request.method === "POST") return false;
  if (request.method !== "GET" && request.method !== "HEAD") return true;
  if (searchParams.get("admin") === "true") return true;
  return pathname.startsWith("/api/contact-enquiries") ||
    pathname.startsWith("/api/imageupload") || pathname === "/api/offices/seed";
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLoginPage = pathname === "/admin/login";
  const isApi = pathname.startsWith("/api/");

  const isUnsafeApiMethod = !["GET", "HEAD", "OPTIONS"].includes(request.method);
  const isPublicContactSubmission =
    pathname === "/api/contact-enquiries" && request.method === "POST";

  if (
    isApi &&
    isUnsafeApiMethod &&
    !isPublicContactSubmission &&
    request.headers.get("origin") !== request.nextUrl.origin
  ) {
    return NextResponse.json(
      { success: false, message: "Request origin is not allowed." },
      { status: 403 }
    );
  }

  if (!isAdminPage && !(isApi && isAdminApiRequest(request))) return NextResponse.next();

  const authenticated = await verifyAdminSession(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
  if (isLoginPage) {
    return authenticated ? NextResponse.redirect(new URL("/admin", request.url)) : NextResponse.next();
  }
  if (authenticated) return NextResponse.next();
  if (isApi) {
    return NextResponse.json({ success: false, message: "Admin authentication required." }, { status: 401 });
  }

  const loginUrl = new URL("/admin/login", request.url);
  loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = { matcher: ["/admin/:path*", "/api/:path*"] };
