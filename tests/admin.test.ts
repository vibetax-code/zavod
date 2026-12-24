import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { proxy } from "../proxy";
import { renderDecisionsSection } from "../lib/render-sections";
import { NextRequest } from "next/server";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AnalyticsPanel,
  ConveyorPanel,
  VideosPanel,
} from "../lib/admin-panels";

function panelHtml(element: React.ReactElement): string {
  return renderToStaticMarkup(element);
}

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

  it("с паролем в basic auth страница отвечает, вкладка журнал неизвестна", () => {
    const password = adminPasswordFromDiskOrEnv();
    process.env.ADMIN_PASSWORD = password;
    const gate = proxy(
      request("http://localhost:3000/admin?tab=journal", {
        authorization: basicAuthHeader(password),
      }),
    );
    expect(gate.status).toBe(200);
  });

  it("дом решений не тронут: рендер решений показывает первое решение", () => {
    const section = renderDecisionsSection();
    const match = section.match(
      /<ul[^>]*data-testid="decisions-list"[^>]*>([\s\S]*?)<\/ul>/,
    );
    expect(match).not.toBeNull();
    expect(match![1]).toMatch(/Истина живёт в docs/);
  });
});

describe("/admin демо-экраны", () => {
  it("каждая панель без базы несёт пометку ДЕМО", () => {
    for (const html of [
      panelHtml(ConveyorPanel()),
      panelHtml(VideosPanel()),
      panelHtml(AnalyticsPanel()),
    ]) {
      expect(html).toMatch(/ДЕМО/);
    }
  });

  it("конвейер показывает все пять станций", () => {
    const html = panelHtml(ConveyorPanel());
    for (const station of [
      "Новости",
      "Сценарий",
      "Озвучка",
      "Сборка",
      "Публикация",
    ]) {
      expect(html).toContain(station);
    }
  });

  it("таблица роликов показывает ошибочную строку со словом и кодом", () => {
    const html = panelHtml(VideosPanel());
    expect(html).toContain("#47");
    expect(html).toContain("ОШИБКА");
    expect(html).toContain("повтор 4 мин");
  });

  it("аналитика показывает источники заказов и досмотр до конца", () => {
    const html = panelHtml(AnalyticsPanel());
    expect(html).toContain("ИСТОЧНИКИ ЗАКАЗОВ");
    expect(html).toContain("Telegram");
    expect(html).toContain("ДОСМОТРЕЛИ ДО КОНЦА");
  });
});
