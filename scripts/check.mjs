#!/usr/bin/env node
import { execFileSync, spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const startedAt = Date.now();
const steps = [];
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const node = process.execPath;
const prettierBin = join(
  root,
  "node_modules",
  "prettier",
  "bin",
  "prettier.cjs",
);
const eslintBin = join(root, "node_modules", "eslint", "bin", "eslint.js");
const nextBin = join(root, "node_modules", "next", "dist", "bin", "next");
const tscBin = join(root, "node_modules", "typescript", "bin", "tsc");
const vitestBin = join(root, "node_modules", "vitest", "vitest.mjs");

const LINTABLE = /\.(cjs|mjs|js|jsx|cts|mts|ts|tsx)$/i;
// prettier умеет не всё: без парсера файл уводит проверку в красную
const PRETTIER_PARSEABLE =
  /\.(cjs|mjs|js|jsx|cts|mts|ts|tsx|json|json5|yaml|yml|md|css|scss|html|graphql|handlebars)$/i;

function gitFiles() {
  return execFileSync("git", ["ls-files"], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })
    .split("\n")
    .map((line) => line.replace(/\r$/, ""))
    .filter((line) => line.length > 0);
}

function spawnTool(command, args) {
  // shell: false и прямой argv — одинаково работает в Windows и POSIX
  return spawnSync(command, args, {
    cwd: root,
    stdio: ["ignore", "pipe", "pipe"],
    encoding: "utf8",
    shell: false,
    maxBuffer: 64 * 1024 * 1024,
  });
}

function record(name, ok, started, output) {
  const durationMs = Date.now() - started;
  steps.push({ name, ok, durationMs });
  console.log(`${ok ? "ok  " : "FAIL"} ${name} (${durationMs} ms)`);
  return { ok, output };
}

function runTool(name, command, args) {
  const started = Date.now();
  const run = spawnTool(command, args);
  const output = `${run.stdout ?? ""}${run.stderr ?? ""}`;
  return record(name, run.status === 0, started, output);
}

function runChunked(name, command, args, files) {
  const started = Date.now();
  // по 80 файлов за прогон: лимит на длину командной строки в Windows
  const chunkSize = 80;
  for (let i = 0; i < files.length; i += chunkSize) {
    const chunk = files.slice(i, i + chunkSize);
    const run = spawnTool(command, [...args, ...chunk]);
    if (run.status !== 0) {
      const output = `${run.stdout ?? ""}${run.stderr ?? ""}`;
      return record(name, false, started, output);
    }
  }
  return record(name, true, started, "");
}

function skipped(name) {
  steps.push({ name: `${name} (пропущен)`, ok: false, durationMs: 0 });
  console.log(`skip ${name}`);
  return { ok: false, output: "" };
}

function writeResult(green, failedOutput) {
  const result = {
    status: green ? "green" : "red",
    finishedAt: new Date().toISOString(),
    durationMs: Date.now() - startedAt,
    steps,
    ...(green ? {} : { error: (failedOutput ?? "").slice(-2000) }),
  };
  writeFileSync(
    join(root, ".check-result.json"),
    `${JSON.stringify(result, null, 2)}\n`,
  );
}

let files;
try {
  files = gitFiles();
} catch (error) {
  console.error(`git ls-files failed: ${error.message}`);
  writeResult(false, `git ls-files failed: ${error.message}`);
  process.exit(1);
}

let last = runChunked(
  "prettier --check",
  node,
  [prettierBin, "--check"],
  files.filter((file) => PRETTIER_PARSEABLE.test(file)),
);
let green = last.ok;

last = green
  ? runChunked(
      "eslint",
      node,
      [eslintBin],
      files.filter((file) => LINTABLE.test(file)),
    )
  : skipped("eslint");
green = green && last.ok;

last = green
  ? runTool("next typegen", node, [nextBin, "typegen"])
  : skipped("next typegen");
green = green && last.ok;
const typegenOutput = last.output;

last = green
  ? runTool("tsc --noEmit", node, [tscBin, "--noEmit"])
  : skipped("tsc --noEmit");
green = green && last.ok;

last = green
  ? runTool("vitest run", node, [vitestBin, "run"])
  : skipped("vitest run");
green = green && last.ok;

writeResult(green, green ? "" : last.output || typegenOutput);
console.log(green ? "зелёный" : "красный");
if (!green && last.output) {
  console.error(last.output.slice(-2000));
}
process.exit(green ? 0 : 1);
