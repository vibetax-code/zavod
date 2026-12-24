import {
  readCheckResult,
  readDecisions,
  readJournalHtml,
  readReadmeHtml,
  renderCheckResult,
} from "./docs";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderCheckSection(): string {
  return `<h2>Проверка</h2><p>${renderCheckResult(readCheckResult())}</p>`;
}

export function renderDecisionsSection(): string {
  const items = readDecisions()
    .map(
      (decision) =>
        `<li><span class="text-zinc-500">${escapeHtml(decision.date)}</span> · <span class="font-medium">${escapeHtml(decision.author)}</span> · <span>${escapeHtml(decision.name)}</span></li>`,
    )
    .join("");
  return `<h2>Решения</h2><ul data-testid="decisions-list">${
    items.length > 0 ? items : "<li>Решений пока нет.</li>"
  }</ul>`;
}

export function renderReadmeSection(): string {
  return `<h2>Что это</h2><div>${readReadmeHtml()}</div>`;
}

export function renderJournalSection(): string {
  return `<h2>Журнал</h2><div>${readJournalHtml()}</div>`;
}
