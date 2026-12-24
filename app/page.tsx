import Link from "next/link";

const PROJECT_NAME = "zavod";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{PROJECT_NAME}</h1>
      <p className="max-w-md text-center text-lg text-zinc-600 dark:text-zinc-400">
        Машина коротких видео — завод, который делает ролики из новостей.
      </p>
      <Link
        href="/admin"
        className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white dark:bg-white dark:text-zinc-950"
      >
        Админка
      </Link>
    </main>
  );
}
