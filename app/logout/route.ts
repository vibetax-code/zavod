import { clearedSessionCookieAttributes, SESSION_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  return new Response(null, {
    status: 303,
    headers: {
      location: "/",
      "set-cookie": `${SESSION_COOKIE}=:deleted; ${clearedSessionCookieAttributes()}`,
    },
  });
}
