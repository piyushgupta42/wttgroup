import { SignJWT, jwtVerify } from "jose";
import { timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "wtt_admin_session";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8;

const SESSION_ISSUER = "wtt-group-admin";
const SESSION_AUDIENCE = "wtt-group-admin";

function getAdminConfig() {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!username || !password || !secret || secret.length < 32) {
    throw new Error("Set ADMIN_USERNAME, ADMIN_PASSWORD, and a 32-character ADMIN_SESSION_SECRET.");
  }
  return { username, password, secret };
}

function getSessionKey() {
  return new TextEncoder().encode(getAdminConfig().secret);
}

export async function createAdminSession() {
  const { username } = getAdminConfig();
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(username.toLowerCase())
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_MAX_AGE}s`)
    .sign(getSessionKey());
}

export async function verifyAdminSession(token?: string) {
  if (!token) return false;
  try {
    const { username } = getAdminConfig();
    const { payload } = await jwtVerify(token, getSessionKey(), {
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
    });
    return payload.role === "admin" && payload.sub === username.toLowerCase();
  } catch {
    return false;
  }
}

export function isValidAdminCredentials(username: string, password: string) {
  try {
    const config = getAdminConfig();
    return safeEqual(username.trim().toLowerCase(), config.username.toLowerCase()) &&
      safeEqual(password, config.password);
  } catch {
    return false;
  }
}

function safeEqual(candidate: string, expected: string) {
  const left = Buffer.from(candidate);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
