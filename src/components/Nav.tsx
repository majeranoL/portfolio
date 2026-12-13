import { Recruiter } from "./Hiring";

import type { Origin } from "../hooks/useTheme";
import { useEffect, useRef } from "react";
import { Sun, Moon, Menu, X } from "lucide-react";
import { navLinks, resume } from "../lib/content";
export function Nav({
  theme,
  toggleTheme,
}: {
  theme: string;
  toggleTheme: (origin: Origin) => void;
}) {
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (document.querySelector("dialog[open]")) return;
        menu.current?.showModal();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const links = navLinks.map(({ label, href }) => (
    <a key={href} href={href} onClick={() => menu.current?.close()}>
      {label}
    </a>
  ));
  return (
    <nav>
      <div className="container bar">
        <a
          className="logo"
          onClick={(event) => {
            const el = event.currentTarget;
            if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            el.querySelector(".orbital")?.animate(
              [{ opacity: 1 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }],
              { duration: 680 },
            );
            el.querySelectorAll(".orbital-dust i").forEach((dot, i) =>
              dot.animate(
                [
                  { translate: "0 0", opacity: 0 },
                  {
                    translate:
                      Math.cos((i * Math.PI) / 8) * (17 + (i % 4) * 4) +
                      "px " +
                      Math.sin((i * Math.PI) / 8) * (17 + (i % 4) * 4) +
                      "px",
                    opacity: 1,
                    offset: 0.45,
                  },
                  { translate: "0 0", opacity: 0 },
                ],
                { duration: 620, delay: i * 6 },
              ),
            );
          }}
          href="#top"
          aria-label="Lian Majerano, home"
        >
          <svg
            className="orbital"
            viewBox="0 0 64 64"
            aria-hidden="true"
            fill="currentColor"
          >
            <g
              className="orbit-ring"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path d="M1 32a31 10 0 0 1 62 0" />
              <circle
                cx="58.85"
                cy="27"
                r="3.6"
                stroke="none"
                fill="currentColor"
              />
            </g>
            <path d="M20 9h11v35h19l-4 10H20Z" />
            <g className="orbit-ring" fill="none">
              <path
                d="M1 32a31 10 0 0 0 62 0"
                stroke="var(--bg)"
                strokeWidth="6"
              />
              <path
                d="M1 32a31 10 0 0 0 62 0"
                stroke="currentColor"
                strokeWidth="2.2"
              />
            </g>
          </svg>
          <span className="orbital-dust" aria-hidden="true">
            {Array.from({ length: 16 }, (_, i) => (
              <i key={i} style={{ transform: "rotate(" + i * 22.5 + "deg)" }} />
            ))}
          </span>
        </a>
        <div className="desktop">{links.slice(0, -1)}</div>
        <button
          aria-label="Toggle theme"
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            toggleTheme({
              x: rect.left + rect.width / 2,
              y: rect.top + rect.height / 2,
            });
          }}
        >
          {theme === "dark" ? <Sun /> : <Moon />}
        </button>
        <Recruiter />
        <button
          className="mobile"
          aria-label="Menu"
          onClick={() => menu.current?.showModal()}
        >
          <Menu />
        </button>
        <dialog ref={menu} aria-label="Quick navigation">
          <button aria-label="Close" onClick={() => menu.current?.close()}>
            <X />
          </button>
          <strong>Jump to</strong>
          {links}
          <a href={resume.path} download onClick={() => menu.current?.close()}>
            Download Resume
          </a>
        </dialog>
      </div>
    </nav>
  );
}
