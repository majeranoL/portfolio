import { stack } from "../lib/content";
import { Reveal } from "./Reveal";

const featuredNames = ["React", "Next.js", "TypeScript", "Frappe", "ERPNext", "Functional Testing"];
const allSkills = stack.flatMap(({ items }) => items);
const featuredSkills = featuredNames.flatMap((name) =>
  allSkills.filter((item) => item.name === name),
);
const skillGroups = [
  { group: "Core skills", items: featuredSkills },
  ...stack.map(({ group, items }) => ({
    group,
    items: items.filter((item) => !featuredNames.includes(item.name)),
  })),
];

export function Stack() {
  return (
    <section id="stack" className="section">
      <div className="container">
        <Reveal>
          <p className="section-label">03 / Stack &amp; Skills</p>
        </Reveal>
        <div className="stack-grid">
          {skillGroups.map((group, index) => (
            <Reveal key={group.group} delay={index * 100}>
              <div className="stack-group">
                <h3 className="stack-group-name">{group.group}</h3>
                <ul className="stack-items">
                  {group.items.map((item) =>
                    item.url ? (
                      <li key={item.name}>
                        <a
                          className="skill-chip"
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {item.logo && (
                            <img
                              className="skill-chip-logo"
                              src={item.logo}
                              alt=""
                              width={20}
                              height={20}
                              loading="lazy"
                            />
                          )}
                          {item.name}
                        </a>
                      </li>
                    ) : (
                      <li key={item.name} className="badge">
                        {item.name}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}