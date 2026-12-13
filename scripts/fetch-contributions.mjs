import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const USER = "majeranoL";
const MIN_YEAR = 2024;

const OUTPUT = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src",
  "lib",
  "github-contributions.json",
);

const CURRENT_YEAR = new Date().getUTCFullYear();

function parseCells(html) {
  const tooltipCounts = new Map();
  const tipRe = /<tool-tip[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/g;
  let tip;
  while ((tip = tipRe.exec(html))) {
    const id = tip[1];
    const text = tip[2];
    const match = /(\d+)\s+contribution/.exec(text);
    tooltipCounts.set(id, match ? Number(match[1]) : 0);
  }

  const days = [];
  const cellRe = /<td[^>]*\bclass="ContributionCalendar-day"[^>]*>/g;
  let cell;
  while ((cell = cellRe.exec(html))) {
    const attrs = cell[0];
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(attrs);
    const id = /\bid="([^"]+)"/.exec(attrs);
    const level = /data-level="([0-4])"/.exec(attrs);
    if (!date || !id || !level) continue;
    if (Number(level[1]) && !tooltipCounts.get(id[1]))
      throw new Error("Missing contribution count");
    days.push({
      date: date[1],
      count: tooltipCounts.get(id[1]) ?? 0,
      level: Number(level[1]),
    });
  }
  return days;
}

async function read(url, json = false) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "majeranoL-portfolio",
      ...(json && process.env.GITHUB_TOKEN
        ? { Authorization: "Bearer " + process.env.GITHUB_TOKEN }
        : {}),
    },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error("GitHub HTTP " + response.status);
  return json ? response.json() : response.text();
}
const generatedAt = new Date().toISOString();
const byYear = {};
const years = [];
for (let year = MIN_YEAR; year <= CURRENT_YEAR; year++) {
  const html = await read(
    "https://github.com/users/" +
      USER +
      "/contributions?from=" +
      year +
      "-01-01&to=" +
      year +
      "-12-31",
  );
  const cells = parseCells(html).filter((d) => d.date.startsWith(year + "-"));
  if (cells.length < 365) throw new Error("Incomplete calendar " + year);
  const days = cells
    .filter((d) => d.count > 0 && d.date <= generatedAt.slice(0, 10))
    .sort((a, b) => a.date.localeCompare(b.date));
  byYear[year] = { days, total: days.reduce((n, d) => n + d.count, 0) };
  years.push(year);
}
const repos = [];
const languages = {};
for (let page = 1; ; page++) {
  const list = await read(
    "https://api.github.com/users/" + USER + "/repos?per_page=100&page=" + page,
    true,
  );
  for (const repo of list) {
    if (repo.private || repo.visibility !== "public") continue;
    repos.push({ name: repo.name, pushed: repo.pushed_at });
    if (repo.fork) continue;
    const bytes = await read(
      "https://api.github.com/repos/" +
        USER +
        "/" +
        encodeURIComponent(repo.name) +
        "/languages",
      true,
    );
    for (const [key, value] of Object.entries(bytes))
      languages[key] = (languages[key] ?? 0) + value;
  }
  if (list.length < 100) break;
}
const recent = repos
  .filter((r) => r.pushed)
  .sort((a, b) => b.pushed.localeCompare(a.pushed))
  .slice(0, 3);
const snapshot = {
  user: USER,
  generatedAt,
  years,
  byYear,
  publicRepos: repos.length,
  languages,
  recent,
};
writeFileSync(OUTPUT, JSON.stringify(snapshot, null, 2) + "\n");
