import Link from "next/link";
import {
  AnalyticsPanel,
  ConveyorPanel,
  DecisionsPanel,
  VideosPanel,
} from "@/lib/admin-panels";
import { DEMO_DAYS_TOTAL, DEMO_STATIONS, DEMO_VIDEOS } from "@/lib/demo-data";
import { readCheckResult } from "@/lib/docs";

export const dynamic = "force-dynamic";

const TABS = [
  { id: "conveyor", label: "Конвейер" },
  { id: "videos", label: "Ролики" },
  { id: "analytics", label: "Аналитика" },
  { id: "decisions", label: "Решения" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function readTab(raw: string | undefined): TabId {
  const tab = TABS.find((t) => t.id === raw);
  return tab ? tab.id : "conveyor";
}

function tabHref(tab: TabId): string {
  return tab === "conveyor" ? "/admin" : `/admin?tab=${tab}`;
}

function queuedCount(): number {
  const seen = new Set<number>();
  let count = 0;
  for (const station of DEMO_STATIONS) {
    for (const work of station.works) {
      if (work.status === "queued" && !seen.has(work.id)) {
        seen.add(work.id);
        count += 1;
      }
    }
  }
  return count;
}

function runningCount(): number {
  const seen = new Set<number>();
  let count = 0;
  for (const station of DEMO_STATIONS) {
    for (const work of station.works) {
      if (work.status === "running" && !seen.has(work.id)) {
        seen.add(work.id);
        count += 1;
      }
    }
  }
  return count;
}

function errorsCount(): number {
  const seen = new Set<number>();
  let count = 0;
  for (const station of DEMO_STATIONS) {
    for (const work of station.works) {
      if (work.status === "error" && !seen.has(work.id)) {
        seen.add(work.id);
        count += 1;
      }
    }
  }
  return count;
}

function headerCheckStatus(): { word: string; className: string } {
  const result = readCheckResult();
  if (result.status === "green") {
    return { word: "OK", className: "text-[#43d167]" };
  }
  if (result.status === "red") {
    return { word: "FAIL", className: "text-[#ff6b5e]" };
  }
  return { word: "—", className: "text-[#8a93a0]" };
}

function HeaderStat({
  label,
  value,
  valueClassName = "text-[#ffb000]",
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="text-[8px] tracking-wider text-[#8a93a0]">{label}</span>
      <span className={`font-mono text-xs font-bold ${valueClassName}`}>
        {value}
      </span>
    </span>
  );
}

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const tab = readTab(Array.isArray(params.tab) ? params.tab[0] : params.tab);
  const check = headerCheckStatus();

  return (
    <main className="flex min-h-screen flex-col lg:h-screen lg:min-h-0 lg:overflow-hidden">
      <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 bg-[#171a1f] px-3 py-1.5 lg:flex-nowrap lg:px-4 lg:py-1.5">
        <span className="whitespace-nowrap font-mono text-[13px] font-bold tracking-wide text-[#ffb000]">
          ЗАВОД · ТЕРМИНАЛ
        </span>
        <span className="whitespace-nowrap rounded bg-[#ffb000]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#ffb000]">
          ДЕМО-ДАННЫЕ
        </span>
        <span className="hidden items-baseline gap-4 font-mono lg:flex">
          <HeaderStat label="ОЧЕРЕДЬ" value={String(queuedCount())} />
          <HeaderStat label="В РАБОТЕ" value={String(runningCount())} />
          <HeaderStat label="РОЛИКИ" value={String(DEMO_VIDEOS.length)} />
          <HeaderStat label="ВЫПУСКОВ 7Д" value={String(DEMO_DAYS_TOTAL)} />
          <HeaderStat
            label="ОШИБКИ"
            value={String(errorsCount())}
            valueClassName="text-[#ff6b5e]"
          />
          <HeaderStat
            label="ПРОВЕРКА"
            value={check.word}
            valueClassName={check.className}
          />
        </span>
        <form action="/logout" method="post" className="ml-auto">
          <button
            type="submit"
            className="rounded border border-[#3a4048] px-3 py-1 font-mono text-[10px] text-[#8a93a0] hover:border-[#8a93a0] hover:text-[#e6edf3]"
          >
            ВЫЙТИ
          </button>
        </form>
      </header>

      <nav className="flex shrink-0 flex-wrap items-center gap-1 border-b border-[#d8dce2] bg-white px-2 pt-1 lg:flex-nowrap lg:px-3">
        {TABS.map((t) => {
          const active = t.id === tab;
          return (
            <Link
              key={t.id}
              href={tabHref(t.id)}
              className={`rounded-t px-2 py-1 text-[11px] font-semibold lg:px-3 ${
                active
                  ? "border border-b-white border-[#d8dce2] bg-white text-[#14171a]"
                  : "text-[#616c78] hover:text-[#14171a]"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
        <span className="w-full whitespace-nowrap pb-1 pr-1 text-[9px] text-[#8a94a0] lg:ml-auto lg:w-auto lg:pb-0">
          обновление каждые 60 с · источник: демо
        </span>
      </nav>

      <div className="min-w-0 flex-1 p-2 lg:min-h-0">
        {tab === "conveyor" && <ConveyorPanel />}
        {tab === "videos" && <VideosPanel />}
        {tab === "analytics" && <AnalyticsPanel />}
        {tab === "decisions" && <DecisionsPanel />}
      </div>
    </main>
  );
}
