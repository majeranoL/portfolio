import snapshot from "./github-contributions.json";
export const latest = snapshot.generatedAt.slice(0, 10);
export const stamp = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
export type Day = {
  date: string;
  count: number;
  level: number;
  week: number;
  row: number;
};
const data: Record<
  string,
  { total: number; days: { date: string; count: number; level: number }[] }
> = snapshot.byYear;
const active = new Map(
  Object.values(data).flatMap((y) => y.days.map((d) => [d.date, d] as const)),
);
export function calendar(year: number) {
  const days: Day[] = [];
  const jan = Date.UTC(year, 0, 1);
  const start = new Date(jan).getUTCDay();
  let run = 0,
    longest = 0;
  for (let i = 0; i < 366; i++) {
    const date = new Date(jan + i * 86400000).toISOString().slice(0, 10);
    if (date > latest || !date.startsWith(String(year))) break;
    const record = active.get(date);
    run = record ? run + 1 : 0;
    longest = Math.max(longest, run);
    days.push({
      date,
      count: record?.count ?? 0,
      level: record?.level ?? 0,
      week: Math.floor((start + i) / 7),
      row: (start + i) % 7,
    });
  }
  return { days, total: data[year]?.total ?? 0, longest };
}
export function streak() {
  let n = 0;
  while (
    active.has(
      new Date(Date.parse(latest) - n * 86400000).toISOString().slice(0, 10),
    )
  )
    n++;
  return n;
}
export const languageBytes = Object.entries(snapshot.languages).sort(
  (a, b) => b[1] - a[1],
);
export const bytes = languageBytes.reduce((a, b) => a + b[1], 0);
