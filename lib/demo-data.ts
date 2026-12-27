export type WorkStatus = "queued" | "running" | "stalled" | "error" | "done";

export type Work = {
  id: number;
  title: string;
  status: WorkStatus;
  stage: string;
  minutes: number;
  progress?: number;
  source?: string;
  assignee?: string;
};

export type Station = {
  name: string;
  status: WorkStatus;
  headline: string;
  works: Work[];
};

export type VideoStatus = "published" | "error";

export type Video = {
  id: number;
  title: string;
  createdAt: string;
  publishedAt?: string;
  format: string;
  duration: string;
  views?: string;
  retention: number;
  curve: string;
  platforms: string[];
  status: VideoStatus;
  note?: string;
};

export type FormatStat = {
  name: string;
  retention: number;
  releases: number;
  delta: number;
};

export type SourceStat = {
  name: string;
  count: number;
  delta: number;
};

export type DayStat = {
  day: string;
  count: number;
  today: boolean;
};

export const DEMO_STATIONS: Station[] = [
  {
    name: "Новости",
    status: "queued",
    headline: "3 ждут",
    works: [
      {
        id: 51,
        title: "Открытие разводного моста",
        status: "queued",
        stage: "в очереди · RSS",
        minutes: 0,
        assignee: "Марина Кольцова",
      },
      {
        id: 52,
        title: "Ремонт дорог на южном",
        status: "queued",
        stage: "в очереди · RSS",
        minutes: 0,
        assignee: "Дмитрий Соколов",
      },
      {
        id: 53,
        title: "Цитата дня",
        status: "queued",
        stage: "в очереди · Telegram",
        minutes: 0,
      },
    ],
  },
  {
    name: "Сценарий",
    status: "running",
    headline: "1 в работе · 2 ждут",
    works: [
      {
        id: 50,
        title: "Дайджест утра",
        status: "running",
        stage: "пишется",
        minutes: 3,
        progress: 40,
        assignee: "Анна Ветрова",
      },
      {
        id: 51,
        title: "Открытие разводного моста",
        status: "queued",
        stage: "ждёт сценария",
        minutes: 0,
        assignee: "Марина Кольцова",
      },
      {
        id: 52,
        title: "Ремонт дорог на южном",
        status: "queued",
        stage: "ждёт сценария",
        minutes: 0,
        assignee: "Дмитрий Соколов",
      },
    ],
  },
  {
    name: "Озвучка",
    status: "stalled",
    headline: "простой 5 мин",
    works: [
      {
        id: 50,
        title: "Дайджест утра",
        status: "queued",
        stage: "след. задача — из СЦЕНАРИЯ · ~ через 4 мин",
        minutes: 0,
        assignee: "Пётр Гаврилов",
      },
    ],
  },
  {
    name: "Сборка",
    status: "running",
    headline: "1 в работе",
    works: [
      {
        id: 49,
        title: "ЦБ снизил ставку",
        status: "running",
        stage: "склейка",
        minutes: 2,
        progress: 60,
        assignee: "Игорь Ланской",
      },
    ],
  },
  {
    name: "Публикация",
    status: "error",
    headline: "ошибка 1",
    works: [
      {
        id: 47,
        title: "Прогноз погоды",
        status: "error",
        stage: "TikTok 429 · повтор 4 мин",
        minutes: 0,
        assignee: "Пётр Гаврилов",
      },
      {
        id: 48,
        title: "Нейросети и вкус",
        status: "done",
        stage: "опубликован 12:31 · TT+YT",
        minutes: 0,
        assignee: "Игорь Ланской",
      },
    ],
  },
];

export const DEMO_CONVEYOR_METRICS = [
  { label: "ТАКТ", value: "2.4 вып/час" },
  { label: "СРЕДНИЙ ЦИКЛ", value: "19 мин" },
  { label: "ПРОСТОЙ/СМЕНУ", value: "12 мин" },
  { label: "СЛОТЫ", value: "3/5" },
  { label: "ОШИБКИ 24Ч", value: "1", alert: true },
  { label: "СЛЕД. АВТОЗАПУСК", value: "12:35" },
];

export const DEMO_VIDEOS: Video[] = [
  {
    id: 48,
    title: "Нейросети научились чувствовать вкус",
    createdAt: "сегодня 12:04",
    publishedAt: "сегодня 12:31",
    format: "Новости",
    duration: "0:58",
    views: "12.4к",
    retention: 62,
    curve: "12,18,21,24",
    platforms: ["TT", "YT"],
    status: "published",
  },
  {
    id: 47,
    title: "Прогноз погоды на выходные",
    createdAt: "сегодня 11:40",
    format: "Новости",
    duration: "0:52",
    retention: 0,
    curve: "",
    platforms: ["TT"],
    status: "error",
    note: "повтор 4 мин",
  },
  {
    id: 46,
    title: "Курс евро снова вырос",
    createdAt: "сегодня 09:31",
    publishedAt: "сегодня 09:58",
    format: "Новости",
    duration: "0:47",
    views: "8.1к",
    retention: 48,
    curve: "12,24,27,29",
    platforms: ["TT"],
    status: "published",
  },
  {
    id: 45,
    title: "Цитата дня · про ремёсла",
    createdAt: "вчера 18:20",
    publishedAt: "вчера 18:45",
    format: "Цитата",
    duration: "0:41",
    views: "15.2к",
    retention: 71,
    curve: "09,12,16,17",
    platforms: ["YT", "IG"],
    status: "published",
  },
  {
    id: 44,
    title: "Как завод собирает ролики за 20 минут",
    createdAt: "вчера 12:00",
    publishedAt: "вчера 12:26",
    format: "Лонрид",
    duration: "3:10",
    views: "4.3к",
    retention: 35,
    curve: "18,28,32,33",
    platforms: ["TT", "VK"],
    status: "published",
  },
  {
    id: 43,
    title: "Дайджест утра",
    createdAt: "вчера 08:05",
    publishedAt: "вчера 08:31",
    format: "Дайджест",
    duration: "1:02",
    views: "7.8к",
    retention: 58,
    curve: "10,15,18,20",
    platforms: ["TT"],
    status: "published",
  },
  {
    id: 42,
    title: "Отчёт ЦБ за квартал",
    createdAt: "вчера 07:10",
    publishedAt: "вчера 07:36",
    format: "Новости",
    duration: "0:55",
    views: "6.4к",
    retention: 49,
    curve: "10,15,18,20",
    platforms: ["TT"],
    status: "published",
  },
  {
    id: 41,
    title: "Открытие разводного моста",
    createdAt: "2 дн 19:12",
    publishedAt: "2 дн 19:40",
    format: "Новости",
    duration: "0:49",
    views: "9.9к",
    retention: 54,
    curve: "10,15,18,20",
    platforms: ["TT"],
    status: "published",
  },
  {
    id: 40,
    title: "Цитата дня · про путь",
    createdAt: "2 дн 18:20",
    publishedAt: "2 дн 18:44",
    format: "Цитата",
    duration: "0:38",
    views: "11.1к",
    retention: 68,
    curve: "08,09,13,14",
    platforms: ["YT"],
    status: "published",
  },
  {
    id: 39,
    title: "Дайджест утра",
    createdAt: "2 дн 08:05",
    publishedAt: "2 дн 08:31",
    format: "Дайджест",
    duration: "1:05",
    views: "5.6к",
    retention: 57,
    curve: "08,12,15,17",
    platforms: ["TT"],
    status: "published",
  },
  {
    id: 38,
    title: "Налоги: что меняется с января",
    createdAt: "3 дн 17:02",
    publishedAt: "3 дн 17:28",
    format: "Новости",
    duration: "0:51",
    views: "3.9к",
    retention: 44,
    curve: "12,21,25,27",
    platforms: ["TT", "VK"],
    status: "published",
  },
];

export const DEMO_VIDEOS_TOTAL = 142;

export const DEMO_FORMATS: FormatStat[] = [
  { name: "Цитата", retention: 70, releases: 14, delta: 2 },
  { name: "Новости", retention: 62, releases: 38, delta: 6 },
  { name: "Дайджест", retention: 57, releases: 9, delta: 1 },
  { name: "Лонрид", retention: 35, releases: 6, delta: -2 },
];

export const DEMO_SOURCES: SourceStat[] = [
  { name: "Telegram", count: 9, delta: 3 },
  { name: "Прямой заход", count: 5, delta: 1 },
  { name: "Рекомендации", count: 3, delta: 0 },
  { name: "Реклама", count: 1, delta: -1 },
];

export const DEMO_SOURCES_TOTAL = 12;

export const DEMO_RETENTION_CURVE = [
  { x: 0, y: 82 },
  { x: 12, y: 62 },
  { x: 26, y: 47 },
  { x: 40, y: 38 },
  { x: 54, y: 32 },
  { x: 68, y: 28 },
  { x: 82, y: 25 },
  { x: 100, y: 24 },
];

export const DEMO_RETENTION_DONE = 38;

export const DEMO_DAYS: DayStat[] = [
  { day: "Пн", count: 4, today: false },
  { day: "Вт", count: 5, today: false },
  { day: "Ср", count: 3, today: false },
  { day: "Чт", count: 5, today: false },
  { day: "Пт", count: 6, today: false },
  { day: "Сб", count: 4, today: false },
  { day: "Вс", count: 7, today: true },
];

export const DEMO_DAYS_TOTAL = 34;
export const DEMO_DAYS_DELTA = 9;
