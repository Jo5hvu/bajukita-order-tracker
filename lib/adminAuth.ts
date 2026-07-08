import crypto from "crypto";
import { cookies } from "next/headers";

export const adminSessionCookieName = "bajukita_admin_session";
const sessionMaxAgeSeconds = 60 * 60 * 8;

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "";
}

function getAdminSecret() {
  return process.env.ADMIN_SESSION_SECRET || getAdminPassword();
}

function signSession(timestamp: string) {
  return crypto
    .createHmac("sha256", getAdminSecret())
    .update(timestamp)
    .digest("hex");
}

function safeEqual(a: string, b: string) {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);

  if (aBuffer.length !== bBuffer.length) return false;

  return crypto.timingSafeEqual(aBuffer, bBuffer);
}

export function getAdminAuthSetupError() {
  if (!getAdminPassword()) {
    return "ADMIN_PASSWORD belum ditetapkan dalam environment.";
  }

  return "";
}

export function verifyAdminPassword(password: string) {
  const adminPassword = getAdminPassword();

  if (!adminPassword) return false;

  return safeEqual(password, adminPassword);
}

export function createAdminSessionValue() {
  const timestamp = Date.now().toString();
  const signature = signSession(timestamp);

  return `${timestamp}.${signature}`;
}

export function isValidAdminSession(value?: string) {
  if (!value || !getAdminSecret()) return false;

  const [timestamp, signature] = value.split(".");
  if (!timestamp || !signature) return false;

  const sessionAgeSeconds = (Date.now() - Number(timestamp)) / 1000;
  if (!Number.isFinite(sessionAgeSeconds) || sessionAgeSeconds < 0) return false;
  if (sessionAgeSeconds > sessionMaxAgeSeconds) return false;

  return safeEqual(signature, signSession(timestamp));
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  const session = cookieStore.get(adminSessionCookieName)?.value;

  return isValidAdminSession(session);
}

export function getAdminSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionMaxAgeSeconds,
  };
}
