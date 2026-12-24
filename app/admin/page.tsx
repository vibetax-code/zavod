import {
  renderAdminHtml,
  renderCheckSection,
  renderDecisionsSection,
  renderJournalSection,
  renderReadmeSection,
} from "@/lib/render-admin";

export const dynamic = "force-dynamic";

export default function Admin() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-12">
      <header className="flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Админка</h1>
        <form action="/logout" method="post">
          <button
            type="submit"
            className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
          >
            Выйти
          </button>
        </form>
      </header>

      <section
        className="max-w-none text-sm"
        dangerouslySetInnerHTML={{ __html: renderCheckSection() }}
      />

      <section
        className="max-w-none text-sm [&_li]:py-0.5 [&_ul]:list-disc [&_ul]:pl-5"
        dangerouslySetInnerHTML={{ __html: renderDecisionsSection() }}
      />

      <section
        className="max-w-none text-sm [&_a]:underline [&_code]:bg-zinc-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.9em] dark:[&_code]:bg-zinc-800"
        dangerouslySetInnerHTML={{ __html: renderReadmeSection() }}
      />

      <section
        className="max-w-none space-y-4 text-sm [&_a]:underline [&_code]:bg-zinc-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.9em] [&_h3.decision]:font-semibold dark:[&_code]:bg-zinc-800"
        dangerouslySetInnerHTML={{ __html: renderJournalSection() }}
      />
    </main>
  );
}
