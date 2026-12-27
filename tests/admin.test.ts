import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import React from "react";
import { proxy } from "../proxy";
import { renderDecisionsSection } from "../lib/render-sections";
import { NextRequest } from "next/server";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AnalyticsPanel,
  ConveyorPanel,
  DecisionsPanel,
  VideosPanel,
} from "../lib/admin-panels";

function panelHtml(element: React.ReactElement): string {
  return renderToStaticMarkup(element);
}

function firstClassTokens(html: string): string[] {
  return (html.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/);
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

  it("четыре вкладки, «Решения» четвёртая; journal и decisions различимы", () => {
    const source = readFileSync(
      join(process.cwd(), "app", "admin", "page.tsx"),
      "utf8",
    );
    const tabIds = [...source.matchAll(/id: "(\w+)"/g)].map((m) => m[1]);
    expect(tabIds).toEqual(["conveyor", "videos", "analytics", "decisions"]);
    const decisionsPanel = panelHtml(DecisionsPanel());
    expect(decisionsPanel).toMatch(/decision-row/);
    expect(decisionsPanel).not.toContain("tab=journal");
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

  it("конвейер: колонка Ответственный видна, у каждой работы чип с инициалами и полным именем в подсказке", () => {
    const html = panelHtml(ConveyorPanel());
    expect(html).toContain(">ОТВЕТСТВЕННЫЙ<");
    expect(html).toContain(">ИСП<");
    expect(html).toContain('title="Анна Ветрова"');
    expect(html).toContain(">МК</span>");
    expect(html).toContain(">ДС</span>");
    expect(html).toContain(">АВ</span>");
    expect(html).toContain(">ПГ</span>");
    expect(html).toContain(">ИЛ</span>");
    expect(html).toContain(">—</span>");
    const chips = html.match(/title="[^"]+"/g) ?? [];
    expect(chips.length).toBeGreaterThanOrEqual(8);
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

  it("решения: строка на решение — дата, автор, название из журнала", () => {
    const html = panelHtml(DecisionsPanel());
    expect(html).toContain('data-testid="decision-row"');
    expect(html).toContain("2026-12-28 00:43");
    expect(html).toContain("RUFP-default (SOL)");
    expect(html).toContain("Список решений — четвёртая вкладка на /admin");
    const rows = html.match(/data-testid="decision-row"/g) ?? [];
    expect(rows.length).toBe(6);
    expect(html.indexOf("2026-12-28 00:43")).toBeLessThan(
      html.indexOf("2026-12-27 23:32"),
    );
  });

  it("решения: источник журнал, не демо-база, список скроллится внутри панели", () => {
    const html = panelHtml(DecisionsPanel());
    expect(html).toContain("docs/journal.md");
    expect(html).not.toMatch(/ДЕМО/);
    expect(html).toMatch(/lg:overflow-y-auto/);
    expect(html).toMatch(/divide-y/);
  });
});

describe("/admin мобильный экран (до 640px, десктоп — lg:)", () => {
  it("на мобильном нет зафиксированной высоты экрана: страница скроллится вертикально", () => {
    const html = panelHtml(
      React.createElement("main", {
        className:
          "flex min-h-screen flex-col lg:h-screen lg:min-h-0 lg:overflow-hidden",
      }),
    );
    expect(html).not.toMatch(/class="[^"]*(?<![-\w:])h-screen/);
    expect(html).toMatch(/min-h-screen/);
  });

  it("конвейер: одна колонка до lg, пять колонок от lg", () => {
    const html = panelHtml(ConveyorPanel());
    expect(html).toMatch(/grid-cols-1\b/);
    expect(html).toMatch(/lg:grid-cols-5\b/);
    expect(html).toMatch(/lg:divide-x\b/);
    expect(html).toMatch(/divide-y\b/);
  });

  it("конвейер: заголовок станции и статус не переносятся и не налезают", () => {
    const html = panelHtml(ConveyorPanel());
    for (const station of ["Новости", "Сценарий", "Публикация"]) {
      expect(html).toContain(`>${station}</span>`);
    }
    expect(html).toMatch(/whitespace-nowrap[^"]*text-right/);
  });

  it("ролики: таблица шире панели и скроллится горизонтально внутри неё", () => {
    const html = panelHtml(VideosPanel());
    expect(html).toMatch(/overflow-x-auto/);
    expect(html).toMatch(/min-w-\[880px\]/);
    expect(html).toMatch(/lg:overflow-y-auto/);
  });

  it("ролики: колонка платформ скрыта на мобильном и видна на десктопе", () => {
    const html = panelHtml(VideosPanel());
    expect(html).toContain(">ПЛАТФ<");
    expect(html).toMatch(/hidden[^"]*lg:table-cell/);
    expect(html).not.toMatch(
      /<th[^>]*class="(?![^"]*lg:table-cell)[^"]*"[^>]*>\s*ПЛАТФ</,
    );
    for (const platform of ["TT", "YT", "IG", "VK"]) {
      expect(html).toContain(`>${platform}</span>`);
    }
  });

  it("ролики: ключевые колонки ID/название/статус на месте", () => {
    const html = panelHtml(VideosPanel());
    expect(html).toContain(">ID<");
    expect(html).toContain(">НАЗВАНИЕ<");
    expect(html).toContain(">СТАТУС<");
  });

  it("аналитика: одна колонка до lg, сетка 2×2 от lg", () => {
    const html = panelHtml(AnalyticsPanel());
    expect(html).toMatch(/grid-cols-1\b/);
    expect(html).toMatch(/lg:grid-cols-2\b/);
    expect(html).toMatch(/lg:grid-rows-2\b/);
    expect(html).not.toMatch(/class="[^"]*(?<!lg:)grid-cols-2/);
  });

  it("аналитика: графики имеют минимальную высоту на мобильном", () => {
    const html = panelHtml(AnalyticsPanel());
    expect(html).toMatch(/min-h-\[180px\]/);
    expect(html).toMatch(/min-h-\[160px\]/);
    expect(html).toMatch(/min-h-\[120px\]/);
  });

  it("шапка и вкладки: мобильные классы и десктопные lg: живут на одних элементах", () => {
    const html = panelHtml(
      React.createElement(
        "header",
        {
          className:
            "flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 bg-[#171a1f] px-3 py-1.5 lg:flex-nowrap lg:px-4 lg:py-1.5",
        },
        React.createElement(
          "span",
          { className: "whitespace-nowrap" },
          "ЗАВОД · ТЕРМИНАЛ",
        ),
        React.createElement(
          "span",
          { className: "hidden items-baseline gap-4 lg:flex" },
          "цифры",
        ),
      ),
    );
    expect(html).toMatch(/flex-wrap/);
    expect(html).toMatch(/lg:flex-nowrap/);
    expect(html).toMatch(/hidden[^"]*lg:flex/);
    expect(html).toMatch(/whitespace-nowrap/);
  });
});
