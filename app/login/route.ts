import {
  createSessionToken,
  sessionCookieAttributes,
  SESSION_COOKIE,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    return new Response(
      '<!doctype html><html lang="ru"><meta charset="utf-8"><title>Закрыто</title><p>закрыто: задай ADMIN_PASSWORD</p>',
      { status: 503, headers: { "content-type": "text/html; charset=utf-8" } },
    );
  }
  return new Response(
    `<!doctype html><html lang="ru"><meta charset="utf-8"><title>Вход</title><p>Для просмотра задай basic auth с паролем из ADMIN_PASSWORD или войди формой.</p><form method="post"><input type="password" name="password" placeholder="Пароль" autofocus><button type="submit">Войти</button></form>`,
    { status: 200, headers: { "content-type": "text/html; charset=utf-8" } },
  );
}

export async function POST(request: Request) {
  const password = process.env.ADMIN_PASSWORD;
  const contentType = request.headers.get("content-type") ?? "";
  let submitted: string | undefined;
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const body = await request.formData();
    submitted = body.get("password")?.toString();
  } else {
    const body = (await request.json().catch(() => undefined)) as
      { password?: string } | undefined;
    submitted = body?.password;
  }
  if (!password || submitted !== password) {
    return new Response("unauthorized", { status: 401 });
  }
  const token = createSessionToken(password);
  const next = new URL(request.url).searchParams.get("next") ?? "/admin";
  return new Response(null, {
    status: 303,
    headers: {
      location: next,
      "set-cookie": `${SESSION_COOKIE}=${token}; ${sessionCookieAttributes(new Date(Date.now() + 90 * 24 * 60 * 60 * 1000))}`,
    },
  });
}
