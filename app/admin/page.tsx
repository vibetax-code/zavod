import Link from "next/link";
import {
  renderCheckSection,
  renderDecisionsSection,
  renderJournalSection,
  renderReadmeSection,
} from "@/lib/render-admin";
import { AnalyticsPanel, ConveyorPanel, VideosPanel } from "@/lib/admin-panels";
import { DEMO_DAYS_TOTAL, DEMO_STATIONS, DEMO_VIDEOS } from "@/lib/demo-data";
import { readCheckResult } from "@/lib/docs";

export const dynamic = "force-dynamic";

const TABS = [
  { id: "conveyor", label: "Конвейер" },
  { id: "videos", label: "Ролики" },
  { id: "analytics", label: "Аналитика" },
  { id: "journal", label: "Журнал" },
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
    <main className="flex h-screen min-h-0 flex-col overflow-hidden">
      <header className="flex shrink-0 items-center gap-4 bg-[#171a1f] px-4 py-1.5">
        <span className="font-mono text-[13px] font-bold tracking-wide text-[#ffb000]">
          ЗАВОД · ТЕРМИНАЛ
        </span>
        <span className="rounded bg-[#ffb000]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#ffb000]">
          ДЕМО-ДАННЫЕ
        </span>
        <span className="hidden items-baseline gap-4 font-mono md:flex">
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
            className="rounded border border-[#3a4048] px-3 py-0.5 font-mono text-[10px] text-[#8a93a0] hover:border-[#8a93a0] hover:text-[#e6edf3]"
          >
            ВЫЙТИ
          </button>
        </form>
      </header>

      <nav className="flex shrink-0 items-center gap-1 border-b border-[#d8dce2] bg-white px-3 pt-1">
        {TABS.map((t) => {
          const active = t.id === tab;
          return (
            <Link
              key={t.id}
              href={tabHref(t.id)}
              className={`rounded-t px-3 py-1 text-[11px] font-semibold ${
                active
                  ? "border border-b-white border-[#d8dce2] bg-white text-[#14171a]"
                  : "text-[#616c78] hover:text-[#14171a]"
              }`}
            >
              {t.label}
            </Link>
          );
        })}
        <span className="ml-auto pr-1 text-[9px] text-[#8a94a0]">
          1440×900 без прокрутки · скролл внутри таблиц и списков
        </span>
      </nav>

      <div className="min-h-0 flex-1 p-2">
        {tab === "conveyor" && <ConveyorPanel />}
        {tab === "videos" && <VideosPanel />}
        {tab === "analytics" && <AnalyticsPanel />}
        {tab === "journal" && (
          <div className="h-full min-h-0 overflow-y-auto rounded border border-[#c9ced6] bg-white p-4">
            <div className="max-w-3xl space-y-8 text-sm [&_a]:underline [&_code]:bg-zinc-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.9em]">
              <section
                className="max-w-none"
                dangerouslySetInnerHTML={{ __html: renderCheckSection() }}
              />
              <section
                className="max-w-none [&_li]:py-0.5 [&_ul]:list-disc [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: renderDecisionsSection() }}
              />
              <section
                className="max-w-none"
                dangerouslySetInnerHTML={{ __html: renderReadmeSection() }}
              />
              <section
                className="max-w-none space-y-4 [&_h3.decision]:font-semibold"
                dangerouslySetInnerHTML={{ __html: renderJournalSection() }}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
