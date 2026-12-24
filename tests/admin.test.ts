import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { proxy } from "../proxy";
import { renderDecisionsSection } from "../lib/render-sections";
import { NextRequest } from "next/server";

function request(
  url: string,
  options: { method?: string; authorization?: string } = {},
): NextRequest {
  const headers = new Headers();
  if (options.authorization) {
    headers.set("authorization", options.authorization);
  }
  return new NextRequest(new URL(url, "http://localhost:3000"), {
    method: options.method ?? "GET",
    headers,
  });
}

function basicAuthHeader(password: string): string {
  return `Basic ${Buffer.from(`admin:${password}`).toString("base64")}`;
}

function adminPasswordFromDiskOrEnv(): string {
  try {
    const file = readFileSync(join(process.cwd(), ".env.local"), "utf8");
    const match = file.match(/^ADMIN_PASSWORD=(.+)$/m);
    if (match) return match[1].trim();
  } catch {
    // файла нет: сборщик и проверка pull request работают без .env.local
  }
  const fromEnv = process.env.ADMIN_PASSWORD;
  if (!fromEnv) {
    throw new Error("ADMIN_PASSWORD не найден ни в .env.local, ни в окружении");
  }
  return fromEnv;
}

describe("/admin доступ", () => {
  it("без входа GET уводит на /login с адресом возврата", () => {
    process.env.ADMIN_PASSWORD = "test-password";
    const response = proxy(request("http://localhost:3000/admin"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Fadmin",
    );
  });

  it("POST без входа получает 401", () => {
    process.env.ADMIN_PASSWORD = "test-password";
    const response = proxy(
      request("http://localhost:3000/admin", { method: "POST" }),
    );
    expect(response.status).toBe(401);
  });

  it("с паролем в basic auth страница показывает первое решение", () => {
    const password = adminPasswordFromDiskOrEnv();
    process.env.ADMIN_PASSWORD = password;
    const gate = proxy(
      request("http://localhost:3000/admin", {
        authorization: basicAuthHeader(password),
      }),
    );
    expect(gate.status).toBe(200);
    const section = renderDecisionsSection();
    const match = section.match(
      /<ul[^>]*data-testid="decisions-list"[^>]*>([\s\S]*?)<\/ul>/,
    );
    expect(match).not.toBeNull();
    expect(match![1]).toMatch(/Истина живёт в docs/);
  });
});
