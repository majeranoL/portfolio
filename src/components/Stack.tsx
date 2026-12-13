import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { contexts, evidence, type Context } from "../lib/skillEvidence";
import { MatrixText } from "./MatrixText";
import {
  PanelsTopLeft,
  Database,
  Smartphone,
  BriefcaseBusiness,
  ScanSearch,
  Terminal,
} from "lucide-react";
import { stack } from "../lib/content";
const icons = [
  PanelsTopLeft,
  Database,
  Smartphone,
  BriefcaseBusiness,
  ScanSearch,
  Terminal,
];
export function Stack() {
  const [filter, setFilter] = useState<Context | null>(null);
  const [active, setActive] = useState("React");
  const groups = stack
    .map(({ group, items }, i) => ({
      group,
      Icon: icons[i] ?? Terminal,
      items: items.filter(({ name }) => !filter || evidence[name]?.[filter]),
    }))
    .filter((g) => g.items.length);
  const selected = groups.some((g) =>
    g.items.some((item) => item.name === active),
  )
    ? active
    : (groups[0]?.items[0]?.name ?? "");
  return (
    <section id="stack" className="container section">
      <h2>
        <MatrixText>Technical skills.</MatrixText>
      </h2>
      <p className="skill-intro">
        Choose a skill to see where I used it, or filter by project.
      </p>
      <div className="filters" role="group" aria-label="Filter skills by work">
        <button aria-pressed={!filter} onClick={() => setFilter(null)}>
          All skills
        </button>
        {(Object.keys(contexts) as Context[]).map((key) => (
          <button
            key={key}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {contexts[key]}
          </button>
        ))}
      </div>
      <div className="skill-layout">
        <div className="skills">
          {groups.map(({ Icon, group, items }, i) => (
            <div key={group}>
              <strong>
                <Icon />
                <MatrixText delay={(i % 3) * 70}>{group}</MatrixText>
              </strong>
              <div className="skill-choices">
                {items.map(({ name }) => (
                  <button
                    key={name}
                    aria-pressed={name === selected}
                    aria-controls="examples"
                    onClick={() => {
                      setActive(name);
                      if (matchMedia("(max-width:760px)").matches)
                        document
                          .getElementById("examples")
                          ?.scrollIntoView({ block: "nearest" });
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <aside id="examples" aria-live="polite" aria-atomic="true">
          <small>Selected skill</small>
          <h3>
            <MatrixText>{selected}</MatrixText>
          </h3>
          {Object.entries(evidence[selected] ?? {})
            .filter(([key]) => !filter || key === filter)
            .map(([key, text]) => (
              <div key={key}>
                {key === "practice" ? (
                  <strong>{contexts.practice}</strong>
                ) : (
                  <a
                    href={"#" + key}
                    onClick={() => {
                      const el = document.getElementById(key);
                      if (el instanceof HTMLDetailsElement) el.open = true;
                    }}
                  >
                    {contexts[key as Context]}
                    <ArrowUpRight />
                  </a>
                )}
                <p>{text}</p>
              </div>
            ))}
        </aside>
      </div>
    </section>
  );
}
