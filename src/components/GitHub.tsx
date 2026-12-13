import { useEffect, useMemo, useState, useRef } from "react";
import { ArrowUpRight, Box, Grid2X2 } from "lucide-react";
import { MatrixText } from "./MatrixText";
import snapshot from "../lib/github-contributions.json";
import { site } from "../lib/content";
import {
  calendar,
  streak,
  latest,
  stamp,
  languageBytes,
  bytes,
} from "../lib/activity";
import { City } from "./City";
import "../styles/activity.css";

const years = snapshot.years;
const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
export function GitHub() {
  const [year, setYear] = useState(years[years.length - 1] ?? 2026);
  const [city, setCity] = useState(false);
  const [selected, select] = useState(-1);
  const { total, days, longest } = useMemo(() => calendar(year), [year]);
  const peak = days.reduce(
    (best, d, i) => (d.count > (days[best]?.count ?? 0) ? i : best),
    0,
  );
  const index = selected >= 0 ? selected : peak;
  const day = days[index];
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = grid.current;
    const scroll = el?.closest<HTMLElement>(".gh-grid-scroll");
    if (!el || !scroll) return;
    function center() {
      const cell = el?.children[peak];
      if (!cell || !scroll) return;
      scroll.scrollLeft +=
        cell.getBoundingClientRect().left -
        scroll.getBoundingClientRect().left -
        scroll.clientWidth / 2;
    }
    const observer = new ResizeObserver(center);
    observer.observe(scroll);
    return () => observer.disconnect();
  }, [peak, city, year]);
  const stats = [
    [year + " contributions", total],
    ["Current streak", streak()],
    ["Longest in " + year, longest],
    ["Public repositories", snapshot.publicRepos],
  ] as const;
  function navigate(next: number) {
    const i = Math.max(0, Math.min(days.length - 1, next));
    select(i);
    const cell = grid.current?.children[i] as HTMLElement | undefined;
    cell?.focus({ preventScroll: true });
    cell?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "instant",
    });
  }
  return (
    <section id="github" className="section container">
      <div className="row">
        <h2>
          <MatrixText>GitHub activity.</MatrixText>
        </h2>
        <a href={site.github.url}>
          @{site.github.user}
          <ArrowUpRight />
        </a>
      </div>
      <div className="stats">
        {stats.map(([label, value], i) => (
          <div key={label}>
            <strong>
              <MatrixText key={value} delay={i * 70}>
                {String(value)}
              </MatrixText>
              {(i === 1 || i === 2) && (
                <small> {value === 1 ? "day" : "days"}</small>
              )}
            </strong>
            <small>{label}</small>
          </div>
        ))}
      </div>
      <div className="activity-panel">
        <div className="activity-toolbar">
          <div>
            {years.map((y) => (
              <button
                key={y}
                aria-pressed={year === y}
                onClick={() => {
                  setYear(y);
                  select(-1);
                }}
              >
                {y}
              </button>
            ))}
          </div>
          <div>
            <button aria-pressed={!city} onClick={() => setCity(false)}>
              <Grid2X2 /> Heatmap
            </button>
            <button aria-pressed={city} onClick={() => setCity(true)}>
              <Box /> 3D city
            </button>
          </div>
        </div>
        {city ? (
          <City index={index} days={days} select={select} />
        ) : (
          <div className="gh-grid-scroll">
            <div className="calendar">
              <div className="months">
                {months.map((m, i) => (
                  <span
                    key={m}
                    style={{
                      gridColumn:
                        1 +
                        Math.floor(
                          (Date.UTC(year, i, 1) - Date.UTC(year, 0, 1)) /
                            604800000 +
                            new Date(Date.UTC(year, 0, 1)).getUTCDay() / 7,
                        ),
                    }}
                  >
                    {m}
                  </span>
                ))}
              </div>
              <div className="weekdays">
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
              </div>
              <div
                className="gh-grid-inner"
                ref={grid}
                onPointerLeave={() => grid.current?.classList.remove("lit")}
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty(
                    "--x",
                    e.clientX - r.left + "px",
                  );
                  e.currentTarget.style.setProperty(
                    "--y",
                    e.clientY - r.top + "px",
                  );
                  e.currentTarget.classList.add("lit");
                }}
                onKeyDown={(e) => {
                  const change = (
                    {
                      ArrowLeft: -7,
                      ArrowRight: 7,
                      ArrowUp: -1,
                      ArrowDown: 1,
                    } as Record<string, number>
                  )[e.key];
                  if (change) {
                    e.preventDefault();
                    navigate(index + change);
                  }
                }}
              >
                {days.map((d, i) => {
                  const label =
                    stamp(d.date) +
                    " · " +
                    d.count +
                    " contribution" +
                    (d.count === 1 ? "" : "s");
                  return (
                    <button
                      key={d.date}
                      tabIndex={i === index ? 0 : -1}
                      title={label}
                      aria-label={label}
                      className={"gh-day level" + d.level}
                      data-selected={i === index}
                      style={{
                        gridColumn: d.week + 1,
                        gridRow: d.row + 1,
                        animationDelay: d.week * 14 + d.row * 6 + "ms",
                      }}
                      onFocus={() => select(i)}
                      onPointerEnter={() => {
                        if (!grid.current?.contains(document.activeElement))
                          select(i);
                      }}
                      onClick={() => select(i)}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}
        <div className="readout">
          <span>
            {day && (
              <>
                {selected < 0 ? "Peak · " : ""}
                {stamp(day.date)} ·{" "}
                <b>
                  {day.count} contribution{day.count === 1 ? "" : "s"}
                </b>
              </>
            )}
          </span>
          {city ? (
            <input
              type="range"
              aria-label="Inspect date"
              min={0}
              max={days.length - 1}
              value={index}
              onChange={(e) => select(+e.target.value)}
            />
          ) : (
            <span className="legend">
              Less
              {[0, 1, 2, 3, 4].map((n) => (
                <i key={n} className={"level" + n} />
              ))}
              More
            </span>
          )}
        </div>
      </div>
      <div className="grid gh-extra">
        <div>
          <h3>
            <MatrixText>Languages</MatrixText>
          </h3>
          <small>Code by bytes · Public repositories excluding forks</small>
          <div className="lang-bar">
            {languageBytes.map(([name, n], i) => (
              <span
                key={name}
                title={name + " " + ((n * 100) / bytes).toFixed(2) + "%"}
                style={{ flexGrow: n, opacity: 1 - i * 0.12 }}
              />
            ))}
          </div>
          <div className="lang-list">
            {languageBytes.map(([name, n]) => (
              <span key={name}>
                {name} <b>{((100 * n) / bytes).toFixed(2)}%</b>
              </span>
            ))}
          </div>
        </div>
        <div>
          <h3>
            <MatrixText>Latest pushes</MatrixText>
          </h3>
          <small>Last push per public repository</small>
          {snapshot.recent.map((r) => (
            <a key={r.name} href={site.github.url + "/" + r.name}>
              {r.name}
              <small>{stamp(r.pushed)}</small>
              <ArrowUpRight />
            </a>
          ))}
        </div>
      </div>
      <small>
        Snapshot · {stamp(latest)} UTC · Current streak ends on the snapshot
        date.
      </small>
    </section>
  );
}
