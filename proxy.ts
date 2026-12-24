import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  createSessionToken,
  parseBasicAuth,
  sessionCookieAttributes,
  shouldExtendSession,
  verifySessionToken,
} from "@/lib/auth";

export function proxy(request: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  const { pathname, search } = request.nextUrl;

  if (!password) {
    return NextResponse.next();
  }

  if (pathname === "/login" || pathname === "/logout") {
    return NextResponse.next();
  }

  const fromCookie = verifySessionToken(
    request.cookies.get(SESSION_COOKIE)?.value,
    password,
  );
  if (fromCookie.ok) {
    if (shouldExtendSession(fromCookie.expiresAt)) {
      const response = NextResponse.next();
      response.cookies.set({
        name: SESSION_COOKIE,
        value: createSessionToken(password),
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        secure: process.env.NODE_ENV === "production",
      });
      return response;
    }
    return NextResponse.next();
  }

  const basic = parseBasicAuth(
    request.headers.get("authorization") ?? undefined,
  );
  if (basic && basic.password === password) {
    return NextResponse.next();
  }

  if (request.method === "GET" || request.method === "HEAD") {
    const login = new URL("/login", request.nextUrl);
    if (pathname !== "/login") {
      login.searchParams.set("next", `${pathname}${search}`);
    }
    return NextResponse.redirect(login);
  }

  return new NextResponse("unauthorized", { status: 401 });
}
