import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "zavod_admin_session";
const NINETY_DAYS_SECONDS = 90 * 24 * 60 * 60;
const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;

export function adminPassword(): string | undefined {
  const value = process.env.ADMIN_PASSWORD;
  return value && value.length > 0 ? value : undefined;
}

function sign(expiresAt: string, password: string): string {
  return createHmac("sha256", password).update(expiresAt).digest("hex");
}

export function createSessionToken(password: string, now = Date.now()): string {
  const expiresAt = new Date(now + NINETY_DAYS_SECONDS * 1000).toISOString();
  return `${expiresAt}.${sign(expiresAt, password)}`;
}

export function verifySessionToken(
  token: string | undefined,
  password: string,
  now = Date.now(),
): { ok: true; expiresAt: Date } | { ok: false } {
  if (!token) return { ok: false };
  const dot = token.lastIndexOf(".");
  if (dot < 0) return { ok: false };
  const expiresAt = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = sign(expiresAt, password);
  const a = Buffer.from(signature, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false };
  const expires = new Date(expiresAt);
  if (Number.isNaN(expires.getTime()) || expires.getTime() <= now) {
    return { ok: false };
  }
  return { ok: true, expiresAt: expires };
}

export function shouldExtendSession(
  expiresAt: Date,
  now = Date.now(),
): boolean {
  return (
    expiresAt.getTime() - now <
    (NINETY_DAYS_SECONDS - THIRTY_DAYS_SECONDS) * 1000
  );
}

export function sessionCookieAttributes(expiresAt: Date): string {
  return `Expires=${expiresAt.toUTCString()}; Path=/; HttpOnly; SameSite=Lax${
    process.env.NODE_ENV === "production" ? "; Secure" : ""
  }`;
}

export function clearedSessionCookieAttributes(): string {
  return "Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; HttpOnly; SameSite=Lax";
}

export function parseBasicAuth(
  header: string | undefined,
): { user: string; password: string } | undefined {
  if (!header?.startsWith("Basic ")) return undefined;
  const decoded = atob(header.slice("Basic ".length));
  const colon = decoded.indexOf(":");
  if (colon < 0) return undefined;
  return {
    user: decoded.slice(0, colon),
    password: decoded.slice(colon + 1),
  };
}

export function isAuthorized(request: {
  cookies: { get(name: string): { value: string } | undefined };
  headers: { get(name: string): string | undefined };
}): boolean {
  const password = adminPassword();
  if (!password) return false;
  const fromCookie = verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value,
    password,
  );
  if (fromCookie.ok) return true;
  const basic = parseBasicAuth(request.headers.get("authorization"));
  return basic !== undefined && basic.password === password;
}
