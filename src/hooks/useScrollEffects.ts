import { particleTrail } from "./particleTrail";
import { mountTorus } from "./torus";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const clamp = (n: number) => Math.max(0, Math.min(n, 1));

function activate() {
  const nav = document.querySelector("nav")!;
  const art = document.querySelector<HTMLElement>(".art")!;
  const torus = mountTorus(art);
  const trail = particleTrail();
  const timelines = Array.from(
    document.querySelectorAll<HTMLElement>(".experience-timeline"),
  );
  const items = Array.from(
    document.querySelectorAll<HTMLElement>(".experience-item"),
  );
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add("arrived");
          observer.unobserve(entry.target);
        }
    },
    { threshold: 0.06 },
  );
  document
    .querySelectorAll(
      "#projects article,.skills>div,.terminal,#github,.education",
    )
    .forEach((el) => observer.observe(el));

  const smooth = matchMedia("(pointer:fine)").matches
    ? new Lenis({
        lerp: 0.15,
        autoRaf: true,
        prevent: (node) =>
          !!node.closest("dialog,.terminal-output,.gh-grid-scroll"),
      })
    : null;
  const dialogs = new MutationObserver(() => {
    if (document.querySelector("dialog[open]")) smooth?.stop();
    else smooth?.start();
  });
  document
    .querySelectorAll("dialog")
    .forEach((d) =>
      dialogs.observe(d, { attributes: true, attributeFilter: ["open"] }),
    );
  let frame = 0,
    anchor = scrollY,
    previous = scrollY;
  const home = document.querySelector<HTMLAnchorElement>(
    'footer a[href="#top"]',
  )!;
  let flight = 0;
  let returnSpread: number | null = null;
  function interrupt() {
    cancelAnimationFrame(flight);
    if (returnSpread !== null) {
      returnSpread = null;
      queue();
    }
    flight = 0;
  }
  function goHome(event: MouseEvent) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey ||
      event.button !== 0
    )
      return;
    event.preventDefault();
    interrupt();
    const start = scrollY;
    smooth?.scrollTo(start, { immediate: true });
    const rect = art.getBoundingClientRect();
    const endOffset = Math.max(0, rect.top + start - innerHeight * 0.24);
    const join = Math.min(start, endOffset + rect.height * 0.86);
    const cruise = Math.min(1350, 450 + (start - join) * 0.09);
    const settle = 1550 + Math.min(430, endOffset);
    // Match velocity across the two curves so the last screen has time to reassemble.
    const speed = Math.min((start - join) / cruise, (1.5 * join) / settle);
    const began = performance.now();
    function tick(now: number) {
      const elapsed = now - began;
      const approach = elapsed < cruise;
      const t = clamp(
        approach ? elapsed / cruise : (elapsed - cruise) / settle,
      );
      const eased = t * t * (3 - 2 * t);
      const y = approach
        ? start - (start - join) * eased + speed * cruise * t * t * (1 - t)
        : join * (1 - eased) - speed * settle * t * (1 - t) * (1 - t);
      if (!approach) {
        returnSpread = 1 - t;
        displayed = returnSpread;
        torus?.scroll(displayed, true);
        queue();
      }
      window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
      if (approach || t < 1) {
        flight = requestAnimationFrame(tick);
        return;
      }
      flight = 0;
      returnSpread = null;
      if (location.hash) history.replaceState(history.state, "", "#top");
      document
        .querySelector<HTMLElement>(".logo")
        ?.focus({ preventScroll: true });
    }
    flight = requestAnimationFrame(tick);
  }
  const controls = new AbortController();
  home.addEventListener("click", goHome, { signal: controls.signal });
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"])
    window.addEventListener(type, interrupt, {
      passive: true,
      signal: controls.signal,
      capture: true,
    });
  let displayed = 0,
    lastTick = performance.now();
  function update() {
    frame = 0;
    const y = Math.max(0, scrollY);
    const view = innerHeight;
    const top = art.parentElement!.getBoundingClientRect().top + art.offsetTop;
    const size = art.offsetHeight;
    const lines = timelines.map((el) => el.getBoundingClientRect());
    const positions = items.map((el) => el.getBoundingClientRect().top);
    const max = document.documentElement.scrollHeight - view;
    nav.style.setProperty("--read", String(clamp(y / Math.max(1, max))));
    if (y < 100 || y >= max - 3 || y < previous - 2 || y < anchor - 8) {
      nav.classList.remove("away");
      anchor = y;
    } else if (y > anchor + 55) {
      nav.classList.add("away");
      anchor = y;
    }
    const target = clamp(
      (Math.min(view * 0.24, top + y) - top) / Math.max(1, size * 0.86),
    );
    const now = performance.now();
    const dt = Math.min(40, now - lastTick);
    lastTick = now;
    if (returnSpread !== null) displayed = returnSpread;
    else if (target < displayed && displayed - target > 0.001) {
      displayed += (target - displayed) * (1 - Math.exp(-dt / 95));
      queue();
    } else displayed = target;
    const p = displayed;
    torus?.scroll(p, returnSpread !== null);
    trail.draw(p, clamp(y / Math.max(1, max)), y);
    art.style.setProperty("--offset", p * 36 + "px");
    previous = y;
    lines.forEach((r, i) =>
      timelines[i]?.style.setProperty(
        "--trace",
        String(clamp((view * 0.64 - r.top) / r.height)),
      ),
    );
    positions.forEach((top, i) =>
      items[i]?.classList.toggle("reached", top < view * 0.64),
    );
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  const resize = new ResizeObserver(queue);
  resize.observe(document.body);
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();
  return () => {
    controls.abort();
    interrupt();
    smooth?.stop();
    smooth?.destroy();
    torus?.dispose();
    trail.dispose();
    dialogs.disconnect();
    resize.disconnect();
    observer.disconnect();
    window.removeEventListener("scroll", queue);
    window.removeEventListener("resize", queue);
    cancelAnimationFrame(frame);
    nav.classList.remove("away");
    document
      .querySelectorAll(".arrived,.reached")
      .forEach((el) => el.classList.remove("arrived", "reached"));
  };
}

export function useScrollEffects() {
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    function change() {
      stop?.();
      stop = media.matches ? undefined : activate();
    }
    change();
    media.addEventListener("change", change);
    return () => {
      media.removeEventListener("change", change);
      stop?.();
    };
  }, []);
}
