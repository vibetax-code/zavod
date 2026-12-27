import {
  DEMO_CONVEYOR_METRICS,
  DEMO_DAYS,
  DEMO_DAYS_DELTA,
  DEMO_DAYS_TOTAL,
  DEMO_FORMATS,
  DEMO_RETENTION_CURVE,
  DEMO_RETENTION_DONE,
  DEMO_SOURCES,
  DEMO_SOURCES_TOTAL,
  DEMO_STATIONS,
  DEMO_VIDEOS,
  DEMO_VIDEOS_TOTAL,
  type Video,
  type WorkStatus,
} from "./demo-data";
import { readDecisions } from "./docs";

const STATUS_DOT: Record<WorkStatus, string> = {
  queued: "bg-[#8a94a0]",
  running: "bg-[#b96a00]",
  stalled: "bg-[#b96a00]",
  error: "bg-[#c0392b]",
  done: "bg-[#0f7b34]",
};

const STATUS_WORD: Record<WorkStatus, string> = {
  queued: "в очереди",
  running: "в работе",
  stalled: "простой",
  error: "ошибка",
  done: "готово",
};

const STATUS_TEXT: Record<WorkStatus, string> = {
  queued: "text-[#616c78]",
  running: "text-[#b96a00]",
  stalled: "text-[#b96a00]",
  error: "text-[#c0392b]",
  done: "text-[#0f7b34]",
};

function PanelHeader({
  title,
  right,
}: {
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex shrink-0 items-center justify-between border-b border-[#d8dce2] bg-[#f3f4f7] px-3 py-1.5">
      <h2 className="text-xs font-bold tracking-wider text-[#14171a]">
        {title}
      </h2>
      <div className="flex items-center gap-3 text-[10px] text-[#616c78]">
        {right}
      </div>
    </div>
  );
}

function Legend() {
  return (
    <>
      {(["done", "running", "error", "queued"] as WorkStatus[]).map((s) => (
        <span key={s} className="flex items-center gap-1">
          <span
            className={`inline-block size-2 rounded-full ${STATUS_DOT[s]}`}
          />
          {STATUS_WORD[s]}
        </span>
      ))}
    </>
  );
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function AssigneeChip({ name }: { name?: string }) {
  if (!name) {
    return (
      <span className="font-mono text-[9px] text-[#8a94a0]" title="">
        —
      </span>
    );
  }
  return (
    <span
      title={name}
      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#c9ced6] bg-[#eef0f3] font-mono text-[7px] font-bold text-[#616c78]"
    >
      {initials(name)}
    </span>
  );
}

function WorkRow({
  id,
  title,
  status,
  stage,
  minutes,
  progress,
  assignee,
}: {
  id: number;
  title: string;
  status: WorkStatus;
  stage: string;
  minutes: number;
  progress?: number;
  assignee?: string;
}) {
  const dim = status === "queued" ? "opacity-70" : "";
  return (
    <div className={`flex gap-2 px-3 py-1.5 ${dim}`}>
      <span
        className={`mt-1 w-0.5 shrink-0 self-stretch ${
          status === "queued" ? "bg-[#8a94a0]" : STATUS_DOT[status]
        }`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className="shrink-0 font-mono text-[10px] font-bold text-[#14171a]">
            #{id}
          </span>
          <span className="truncate text-[11px] text-[#14171a]">{title}</span>
        </div>
        <div
          className={`mt-0.5 flex items-center justify-between text-[10px] ${
            status === "error"
              ? "font-bold text-[#c0392b]"
              : STATUS_TEXT[status]
          }`}
        >
          <span className="truncate">
            {stage}
            {minutes > 0 ? ` · ${minutes} мин` : ""}
          </span>
        </div>
        {typeof progress === "number" && (
          <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#e9ecef]">
            <div
              className="h-full rounded-full bg-[#b96a00]"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-center gap-1">
        <span className="text-[7px] tracking-wider text-[#8a94a0]">ИСП</span>
        <AssigneeChip name={assignee} />
      </div>
    </div>
  );
}

export function ConveyorPanel() {
  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded border border-[#c9ced6] bg-white lg:h-full">
      <PanelHeader
        title="КОНВЕЙЕР"
        right={
          <>
            <Legend />
            <span className="font-bold text-[#14171a]">ОТВЕТСТВЕННЫЙ</span>
            <span>ДЕМО</span>
          </>
        }
      />
      <div className="grid min-h-0 grid-cols-1 gap-px divide-y divide-[#e4e7eb] lg:flex-1 lg:grid-cols-5 lg:gap-0 lg:divide-x lg:divide-y-0">
        {DEMO_STATIONS.map((station) => (
          <div key={station.name} className="flex min-h-0 flex-col">
            <div className="flex items-center justify-between gap-2 border-b border-[#eef0f3] px-2 py-1.5">
              <span className="flex min-w-0 items-center gap-1.5">
                <span
                  className={`inline-block size-2 shrink-0 rounded-full ${STATUS_DOT[station.status]}`}
                />
                <span className="whitespace-nowrap text-[11px] font-bold text-[#14171a]">
                  {station.name}
                </span>
              </span>
              <span
                className={`whitespace-nowrap text-right text-[9px] font-bold ${STATUS_TEXT[station.status]}`}
              >
                {station.headline}
              </span>
            </div>
            <div className="min-h-0 divide-y divide-[#f2f4f6] lg:flex-1 lg:overflow-y-auto">
              {station.works.map((work) => (
                <WorkRow
                  key={`${station.name}-${work.id}`}
                  id={work.id}
                  title={work.title}
                  status={work.status}
                  stage={work.stage}
                  minutes={work.minutes}
                  progress={work.progress}
                  assignee={work.assignee}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-1 border-t border-[#d8dce2] bg-[#fafbfc] px-3 py-1.5 font-mono text-[10px]">
        {DEMO_CONVEYOR_METRICS.map((m) => (
          <span key={m.label} className="flex items-baseline gap-1.5">
            <span className="text-[8px] tracking-wider text-[#8a94a0]">
              {m.label}
            </span>
            <span
              className={`font-bold ${"alert" in m && m.alert ? "text-[#c0392b]" : "text-[#14171a]"}`}
            >
              {m.value}
            </span>
          </span>
        ))}
        <span className="whitespace-nowrap text-[9px] font-bold text-[#b96a00]">
          АНДОН: 2 ЗЕЛ · 2 ЖЁЛТ · 1 КРАС
        </span>
      </div>
    </section>
  );
}

function RetentionSpark({ curve }: { curve: string }) {
  if (!curve) {
    return <span className="text-[10px] text-[#8a94a0]">нет данных</span>;
  }
  const points = curve
    .split(",")
    .map((v, i) => `${i * 20},${28 - (Number(v) / 100) * 26}`)
    .join(" ");
  return (
    <svg viewBox="0 0 60 30" className="h-4 w-14" preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke="#0f7b34"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function VideoRow({ video, zebra }: { video: Video; zebra: boolean }) {
  const error = video.status === "error";
  const retentionColor =
    video.retention >= 60
      ? "bg-[#0f7b34]"
      : video.retention >= 45
        ? "bg-[#b96a00]"
        : "bg-[#c0392b]";
  return (
    <tr
      className={`${error ? "bg-[#fdf3f3]" : zebra ? "bg-[#f7f8fa]" : "bg-white"}`}
    >
      <td className="px-2 py-1">
        <span
          className={`font-mono text-[10px] font-bold ${error ? "text-[#c0392b]" : "text-[#14171a]"}`}
        >
          #{video.id}
        </span>
      </td>
      <td className="max-w-[220px] truncate px-2 py-1 text-[11px] text-[#14171a]">
        {video.title}
      </td>
      <td className="whitespace-nowrap px-2 py-1 text-[10px] text-[#616c78]">
        {video.createdAt}
      </td>
      <td
        className={`whitespace-nowrap px-2 py-1 text-[10px] ${error ? "font-bold text-[#c0392b]" : "text-[#616c78]"}`}
      >
        {error ? "— ошибка" : video.publishedAt}
      </td>
      <td className="whitespace-nowrap px-2 py-1 text-[10px] text-[#616c78]">
        {video.format}
      </td>
      <td className="px-2 py-1 font-mono text-[10px] text-[#14171a]">
        {video.duration}
      </td>
      <td className="px-2 py-1 font-mono text-[10px] text-[#14171a]">
        {video.views ?? "—"}
      </td>
      <td className="px-2 py-1">
        <div className="h-2 w-24 overflow-hidden rounded-full bg-[#e9ecef]">
          {video.retention > 0 && (
            <div
              className={`h-full rounded-full ${retentionColor}`}
              style={{ width: `${video.retention}%` }}
            />
          )}
        </div>
      </td>
      <td
        className={`px-2 py-1 font-mono text-[10px] font-bold ${error ? "text-[#8a94a0]" : retentionColor.replace("bg-", "text-")}`}
      >
        {error ? "н/д" : `${video.retention}%`}
      </td>
      <td className="px-2 py-1">
        <RetentionSpark curve={video.curve} />
      </td>
      <td className="hidden px-2 py-1 lg:table-cell">
        <div className="flex gap-1">
          {video.platforms.map((p) => (
            <span
              key={p}
              className="rounded-full border border-[#d8dce2] bg-[#eef0f3] px-1.5 text-[8px] font-bold text-[#14171a]"
            >
              {p}
            </span>
          ))}
        </div>
      </td>
      <td className="whitespace-nowrap px-2 py-1">
        {error ? (
          <span className="text-[9px] font-bold text-[#c0392b]">
            ОШИБКА · {video.note}
          </span>
        ) : (
          <span className="text-[9px] font-bold text-[#0f7b34]">
            ОПУБЛИКОВАН
          </span>
        )}
      </td>
    </tr>
  );
}

export function VideosPanel() {
  const published = DEMO_VIDEOS.filter((v) => v.status === "published");
  const avg = Math.round(
    published.reduce((sum, v) => sum + v.retention, 0) / published.length,
  );
  const best = DEMO_FORMATS[0];
  const worst = DEMO_FORMATS[DEMO_FORMATS.length - 1];
  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded border border-[#c9ced6] bg-white lg:h-full">
      <PanelHeader
        title="РОЛИКИ · ПОСЛЕДНИЕ"
        right={<span>ДЕМО · CSV · ФИЛЬТР: ВСЁ</span>}
      />
      <div className="min-h-0 overflow-x-auto overflow-y-hidden lg:flex-1 lg:overflow-y-auto">
        <table className="w-full min-w-[880px] border-separate border-spacing-0 text-left">
          <thead className="sticky top-0 z-10">
            <tr className="bg-[#eef0f3] text-[8px] tracking-wider text-[#616c78]">
              {[
                "ID",
                "НАЗВАНИЕ",
                "СОЗДАН",
                "ОПУБЛИКОВАН",
                "ФОРМАТ",
                "ДЛИТ",
                "ПРОСМ",
                "ДОСМОТР ДО КОНЦА",
                "%",
                "УДЕРЖ",
                "ПЛАТФ",
                "СТАТУС",
              ].map((h) => (
                <th
                  key={h}
                  className={`border-b border-[#d8dce2] px-2 py-1 font-semibold ${
                    h === "ПЛАТФ" ? "hidden lg:table-cell" : ""
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DEMO_VIDEOS.map((video, i) => (
              <VideoRow key={video.id} video={video} zebra={i % 2 === 1} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[#d8dce2] bg-[#fafbfc] px-3 py-1.5 font-mono text-[10px]">
        <span className="min-w-0 text-[#616c78]">
          ПОКАЗАНО {DEMO_VIDEOS.length} ИЗ {DEMO_VIDEOS_TOTAL} · СРЕДНИЙ ДОСМОТР{" "}
          {avg}% · ЛУЧШИЙ: {best.name.toUpperCase()} {best.retention}% · ХУДШИЙ:{" "}
          {worst.name.toUpperCase()} {worst.retention}%
        </span>
        <span className="text-[#8a94a0]">ДЕМО</span>
      </div>
    </section>
  );
}

function DeltaBadge({ delta }: { delta: number }) {
  if (delta > 0) {
    return (
      <span className="font-mono text-[9px] font-bold text-[#0f7b34]">
        ▲ +{delta}
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="font-mono text-[9px] font-bold text-[#c0392b]">
        ▼ −{Math.abs(delta)}
      </span>
    );
  }
  return (
    <span className="font-mono text-[9px] font-bold text-[#616c78]">= 0</span>
  );
}

function RetentionChart() {
  const points = DEMO_RETENTION_CURVE.map((p) => `${p.x},${100 - p.y}`).join(
    " ",
  );
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full"
      preserveAspectRatio="none"
    >
      {[50, 75].map((y) => (
        <line
          key={y}
          x1="0"
          x2="100"
          y1={100 - y}
          y2={100 - y}
          stroke="#d8dce2"
          strokeDasharray="2,2"
          strokeWidth="0.5"
        />
      ))}
      <polyline
        points={points}
        fill="none"
        stroke="#1a56db"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function AnalyticsPanel() {
  const maxSource = Math.max(...DEMO_SOURCES.map((s) => s.count));
  const maxDay = Math.max(...DEMO_DAYS.map((d) => d.count));
  return (
    <section className="grid grid-cols-1 gap-2 lg:h-full lg:min-h-0 lg:grid-cols-2 lg:grid-rows-2">
      <div className="flex min-h-0 flex-col overflow-hidden rounded border border-[#c9ced6] bg-[#fafbfc]">
        <PanelHeader
          title="ФОРМАТЫ · ДОСМОТР / ВЫПУСКИ"
          right={<span>ДЕМО</span>}
        />
        <div className="min-h-0 px-3 py-2 lg:flex-1 lg:overflow-y-auto">
          {DEMO_FORMATS.map((f) => (
            <div key={f.name} className="flex items-center gap-2 py-1">
              <span className="w-16 shrink-0 text-[10px] text-[#616c78]">
                {f.name}
              </span>
              <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#e9ecef]">
                <div
                  className={`h-full rounded-full ${f.retention < 40 ? "bg-[#c0392b]" : "bg-[#1a56db]"}`}
                  style={{ width: `${f.retention}%` }}
                />
              </div>
              <span className="w-9 shrink-0 font-mono text-[10px] font-bold text-[#14171a]">
                {f.retention}%
              </span>
              <span className="w-12 shrink-0 font-mono text-[9px] text-[#616c78]">
                {f.releases} вып.
              </span>
              <span className="w-9 shrink-0 text-right">
                <DeltaBadge delta={f.delta} />
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-col overflow-hidden rounded border border-[#c9ced6] bg-[#fafbfc]">
        <PanelHeader
          title={`ИСТОЧНИКИ ЗАКАЗОВ · 7Д · ВСЕГО ${DEMO_SOURCES_TOTAL}`}
          right={<span>ДЕМО</span>}
        />
        <div className="min-h-0 px-3 py-2 lg:flex-1 lg:overflow-y-auto">
          {DEMO_SOURCES.map((s) => (
            <div key={s.name} className="flex items-center gap-2 py-1">
              <span className="w-24 shrink-0 text-[10px] text-[#616c78]">
                {s.name}
              </span>
              <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-[#e9ecef]">
                <div
                  className="h-full rounded-full bg-[#0f7b34]"
                  style={{ width: `${(s.count / maxSource) * 100}%` }}
                />
              </div>
              <span className="w-6 shrink-0 font-mono text-[10px] font-bold text-[#14171a]">
                {s.count}
              </span>
              <span className="w-9 shrink-0 text-right">
                <DeltaBadge delta={s.delta} />
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-col overflow-hidden rounded border border-[#c9ced6] bg-[#fafbfc]">
        <PanelHeader
          title={`УДЕРЖАНИЕ · СРЕДНЕЕ ПО ${DEMO_VIDEOS_TOTAL} РОЛИКАМ`}
          right={<span>ДЕМО</span>}
        />
        <div className="flex min-h-[180px] gap-2 p-2 lg:min-h-0 lg:flex-1">
          <div className="relative min-h-[120px] min-w-0 flex-1 lg:min-h-0">
            <RetentionChart />
            <span className="absolute bottom-0 left-0 font-mono text-[8px] text-[#8a94a0]">
              0с
            </span>
            <span className="absolute bottom-0 right-0 font-mono text-[8px] text-[#8a94a0]">
              60с
            </span>
            <span className="absolute left-1 top-1 font-mono text-[9px] font-bold text-[#b96a00]">
              обрыв 0–5с: −18%
            </span>
          </div>
          <div className="flex w-28 shrink-0 flex-col justify-center rounded border border-[#c9d8f0] bg-[#eef3fb] px-2">
            <span className="font-mono text-xl font-bold text-[#1a56db]">
              {DEMO_RETENTION_DONE}%
            </span>
            <span className="text-[8px] tracking-wider text-[#616c78]">
              ДОСМОТРЕЛИ ДО КОНЦА
            </span>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-col overflow-hidden rounded border border-[#c9ced6] bg-[#fafbfc]">
        <PanelHeader
          title={`ПУБЛИКАЦИИ ПО ДНЯМ · ИТОГО ${DEMO_DAYS_TOTAL} (▲ +${DEMO_DAYS_DELTA})`}
          right={<span>ДЕМО</span>}
        />
        <div className="flex min-h-[160px] items-end gap-2 px-3 pb-4 pt-2 lg:min-h-0 lg:flex-1">
          {DEMO_DAYS.map((d) => (
            <div
              key={d.day}
              className="flex h-full min-h-0 flex-1 flex-col items-center justify-end gap-1"
            >
              <span className="font-mono text-[9px] font-bold text-[#14171a]">
                {d.count}
              </span>
              <div
                className={`w-full rounded-sm ${d.today ? "bg-[#b96a00]" : "bg-[#1a56db]/80"}`}
                style={{ height: `${(d.count / maxDay) * 80}%` }}
              />
              <span className="text-[8px] text-[#616c78]">{d.day}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DecisionsPanel() {
  const decisions = readDecisions();
  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded border border-[#c9ced6] bg-white lg:h-full">
      <PanelHeader
        title="РЕШЕНИЯ · ИЗ DOCS/JOURNAL.MD"
        right={<span>{decisions.length} ЗАП.</span>}
      />
      <div className="min-h-0 divide-y divide-[#f2f4f6] lg:flex-1 lg:overflow-y-auto">
        {decisions.length === 0 ? (
          <div className="px-3 py-2 text-[11px] text-[#616c78]">
            Решений пока нет.
          </div>
        ) : (
          decisions.map((decision) => (
            <div
              key={`${decision.date}-${decision.name}`}
              data-testid="decision-row"
              className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 px-3 py-1.5 text-[11px]"
            >
              <span className="whitespace-nowrap font-mono text-[10px] text-[#616c78]">
                {decision.date}
              </span>
              <span className="whitespace-nowrap font-medium text-[#14171a]">
                {decision.author}
              </span>
              <span className="min-w-0 text-[#14171a]">{decision.name}</span>
            </div>
          ))
        )}
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-[#d8dce2] bg-[#fafbfc] px-3 py-1.5 text-[9px] text-[#8a94a0]">
        <span className="min-w-0">
          источник: docs/journal.md · новые сверху
        </span>
        <span>РЕШЕНИЯ</span>
      </div>
    </section>
  );
}
