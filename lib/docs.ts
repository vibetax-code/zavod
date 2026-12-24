import { readFileSync } from "node:fs";
import { join } from "node:path";
import { marked, Renderer } from "marked";

const DOCS_DIR = join(process.cwd(), "docs");

function readDoc(name: string): string {
  try {
    return readFileSync(join(DOCS_DIR, name), "utf8");
  } catch {
    return `# ${name}\n\nФайл не найден на диске.`;
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export type Decision = {
  date: string;
  author: string;
  name: string;
};

export function readReadmeHtml(): string {
  return marked.parse(readDoc("README.md"), { async: false }) as string;
}

export function readJournalHtml(): string {
  const renderer = new Renderer();
  renderer.heading = ({ tokens, depth }) => {
    const text = marked.parseInline(renderer.parser.parseInline(tokens), {
      async: false,
    }) as string;
    if (text.includes("⚖️")) {
      return `<h${depth} class="decision">${text}</h${depth}>\n`;
    }
    return `<h${depth}>${text}</h${depth}>\n`;
  };
  return marked.parse(readDoc("journal.md"), {
    async: false,
    renderer,
  }) as string;
}

export function readDecisions(): Decision[] {
  const journal = readDoc("journal.md");
  const decisions: Decision[] = [];
  for (const match of journal.matchAll(
    /^## (\d{4}-\d{2}-\d{2} \d{2}:\d{2}) · (.+?) · ⚖️ ([\w-]+) · (.+)$/gmu,
  )) {
    decisions.push({
      date: match[1],
      author: match[2].trim(),
      name: match[4].trim(),
    });
  }
  return decisions;
}

export type CheckResult = {
  status: "green" | "red" | "never";
  finishedAt?: string;
  durationMs?: number;
  steps?: { name: string; ok: boolean; durationMs: number }[];
  error?: string;
};

export function readCheckResult(): CheckResult {
  try {
    const raw = readFileSync(join(process.cwd(), ".check-result.json"), "utf8");
    return JSON.parse(raw) as CheckResult;
  } catch {
    return { status: "never" };
  }
}

export function renderCheckResult(result: CheckResult): string {
  if (result.status === "green") {
    return `✅ зелёный · ${escapeHtml(result.finishedAt ?? "")} · ${result.durationMs ?? 0} мс`;
  }
  if (result.status === "red") {
    return `⛔ красный · ${escapeHtml(result.finishedAt ?? "")} · ${escapeHtml(result.error ?? "")}`;
  }
  return "ещё не запускался";
}
