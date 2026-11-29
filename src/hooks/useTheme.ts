import { useCallback, useLayoutEffect, useRef, useState } from "react";

import { flushSync } from "react-dom";

const STORAGE_KEY = "theme";

type Theme = "dark" | "light";

export type Origin = { x: number; y: number };

function readStoredTheme(): Theme | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "dark" || stored === "light" ? stored : null;
  } catch {
    return null;
  }
}

function getInitialTheme(): Theme {
  const stored = readStoredTheme();
  if (stored) {
    return stored;
  }
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function getNextTheme(current: Theme): Theme {
  return current === "dark" ? "light" : "dark";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  const activeTransition = useRef<ViewTransition | null>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* storage unavailable */
    }
  }, [theme]);

  const toggleTheme = useCallback((origin?: Origin) => {
    if (activeTransition.current) return;

    const updateTheme = () => setTheme(getNextTheme);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!origin || reducedMotion || typeof document.startViewTransition !== "function") {
      updateTheme();
      return;
    }

    const root = document.documentElement;
    const radius = Math.ceil(Math.hypot(
      Math.max(origin.x, root.clientWidth - origin.x),
      Math.max(origin.y, root.clientHeight - origin.y),
    )) + 1;
    root.style.setProperty("--origin-x", `${origin.x}px`);
    root.style.setProperty("--origin-y", `${origin.y}px`);
    root.style.setProperty("--wipe-radius", `${radius}px`);
    root.classList.add("theme-wiping");

    // Commit the theme attribute and button icon before the browser captures the new view.
    const transition = document.startViewTransition(() => flushSync(updateTheme));
    activeTransition.current = transition;
    void transition.finished.catch(() => undefined).finally(() => {
      activeTransition.current = null;
      root.classList.remove("theme-wiping");
      root.style.removeProperty("--origin-x");
      root.style.removeProperty("--origin-y");
      root.style.removeProperty("--wipe-radius");
    });
  }, []);

  return { theme, toggleTheme };
}