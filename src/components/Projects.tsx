import { MatrixText } from "./MatrixText";
import { ArrowUpRight, ChevronDown, ArrowRight } from "lucide-react";
import { projects, site } from "../lib/content";
import { useEffect } from "react";
import "../styles/evidence.css";

export function Projects() {
  useEffect(() => {
    function reveal() {
      const id = location.hash.slice(1);
      if (!projects.some((p) => p.id === id)) return;
      const el = document.getElementById(id);
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        el.querySelector("summary")?.focus({ preventScroll: true });
        el.scrollIntoView({ block: "start" });
      }
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  return (
    <section className="section container" id="projects">
      <div className="row">
        <h2>
          <MatrixText>Selected work.</MatrixText>
        </h2>
        <a href={site.github.url}>
          GitHub <ArrowUpRight />
        </a>
      </div>
      <div className="grid">
        {projects.map((p) => (
          <article key={p.id}>
            <a
              className="cover"
              href={p.demo}
              aria-label={"Open " + p.name + " demo"}
            >
              <img
                width="1280"
                height="720"
                src={p.preview}
                alt={p.name + " public landing page"}
              />
            </a>
            <small>
              {p.role} · {p.year}
            </small>
            <h3>
              <MatrixText>{p.name}</MatrixText>
            </h3>
            <p>{p.description}</p>
            <div className="chips">
              {p.stack.map((s) => (
                <small key={s}>{s}</small>
              ))}
            </div>
            <details id={p.id} className="study">
              <summary aria-label={"The Problem — " + p.name}>
                The Problem <ChevronDown />
              </summary>
              <div className="study-body">
                <p>{p.problem}</p>
                <strong>My contribution</strong>
                <p>{p.contribution}</p>
                <figure>
                  <figcaption>System architecture</figcaption>
                  <ol>
                    {p.flow.map((node, i) => (
                      <li key={node}>
                        {i > 0 && <ArrowRight aria-hidden="true" />}
                        <span>{node}</span>
                      </li>
                    ))}
                  </ol>
                  <small>{p.branch}</small>
                </figure>
                <strong>Design decision</strong>
                <p>{p.decision}</p>
                <strong>
                  {p.id === "community"
                    ? "Confirming payments"
                    : "Handling repeat reports"}
                </strong>
                <p>{p.challenge}</p>
                <strong>Outcome</strong>
                <p>{p.outcome}</p>
              </div>
            </details>
            <div className="links">
              <a href={p.demo}>
                Live demo <ArrowUpRight />
              </a>
              {p.href ? (
                <a href={p.href}>
                  Source code <ArrowUpRight />
                </a>
              ) : (
                <small>Private source code</small>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
