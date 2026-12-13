import { Recruiter } from "./Hiring";
import { MatrixText } from "./MatrixText";
import type { Origin } from "../hooks/useTheme";
import { useEffect, useRef } from "react";
import { Sun, Moon, Menu, X, Command } from "lucide-react";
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
        <a className="logo" href="#top" aria-label="Lian Majerano, home">
          <MatrixText>LM.</MatrixText>
        </a>
        <div className="desktop">{links.slice(0, -1)}</div>
        <button
          className="keys"
          aria-label="Open navigation shortcuts"
          onClick={() => menu.current?.showModal()}
        >
          <Command size={14} /> K
        </button>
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
            Download résumé
          </a>
        </dialog>
      </div>
    </nav>
  );
}
