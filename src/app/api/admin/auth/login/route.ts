import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  createAdminSession,
  isValidAdminCredentials,
} from "../../../../../lib/auth/admin-session";
import { readBoundedJson, RequestBodyTooLargeError } from "../../../../../lib/request-body";
import { apiError, apiSuccess } from "../../../../../lib/api-response";

export const runtime = "nodejs";
const MAX_LOGIN_BODY_BYTES = 8 * 1024;

export async function POST(request: Request) {
  const hasRateLimitConfig = Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  );
  if (!hasRateLimitConfig && process.env.NODE_ENV === "production") {
    return apiError("Login is temporarily unavailable.", 503);
  }
  if (hasRateLimitConfig) {
    try {
      const { loginRateLimit } = await import("../../../../../lib/login-rate-limit");
      const forwarded = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
      const clientIp = request.headers.get("x-real-ip")?.trim() || forwarded || "unknown";
      const { success } = await loginRateLimit.limit(clientIp);
      if (!success) {
        return apiError("Too many login attempts. Try again later.", 429);
      }
    } catch (error) {
      console.error("ADMIN LOGIN RATE LIMIT ERROR:", error);
      if (process.env.NODE_ENV === "production") {
        return apiError("Login is temporarily unavailable.", 503);
      }
    }
  }

  let body: unknown;
  try {
    body = await readBoundedJson(request, MAX_LOGIN_BODY_BYTES);
  } catch (error) {
    return apiError("Invalid login request.", error instanceof RequestBodyTooLargeError ? 413 : 400);
  }

  if (!body || typeof body !== "object" || !("username" in body) || !("password" in body) ||
      typeof body.username !== "string" || typeof body.password !== "string") {
    return apiError("Enter your username and password.", 400);
  }

  if (!isValidAdminCredentials(body.username, body.password)) {
    return apiError("Incorrect username or password.", 401);
  }

  try {
    const token = await createAdminSession();
    const response = apiSuccess();
    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_MAX_AGE,
    });
    return response;
  } catch (error) {
    console.error("ADMIN LOGIN SESSION ERROR:", error);
    return apiError("Admin login is not configured.", 500);
  }
}
