import {
  renderCheckSection,
  renderDecisionsSection,
  renderJournalSection,
  renderReadmeSection,
} from "./render-sections";

export {
  renderCheckSection,
  renderDecisionsSection,
  renderJournalSection,
  renderReadmeSection,
};

export function renderAdminHtml(): string {
  return [
    renderCheckSection(),
    renderDecisionsSection(),
    renderReadmeSection(),
    renderJournalSection(),
  ].join("\n");
}
