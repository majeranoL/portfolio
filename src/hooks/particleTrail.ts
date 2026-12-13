// Crossfade the GPU burst into a sparse, scroll-driven field. No idle animation loop.
export function particleTrail() {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "particle-trail";
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "2",
  });
  const ctx = canvas.getContext("2d")!;
  document.body.append(canvas);
  let seed = 413;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const dots = Array.from({ length: 650 }, () => ({
    x: random(),
    y: random(),
    z: random(),
    rank: random(),
  }));
  let last = [0, 0, 0];
  function draw(burst: number, page: number, y: number) {
    last = [burst, page, y];
    const fade = Math.min(1, Math.max(0, (burst - 0.72) / 0.25));
    canvas.hidden = !fade;
    if (!fade) return;
    const w = innerWidth,
      h = innerHeight,
      d = Math.min(2, devicePixelRatio);
    if (
      canvas.width !== Math.round(w * d) ||
      canvas.height !== Math.round(h * d)
    ) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle =
      document.documentElement.dataset.theme === "light" ? "#111" : "#fff";
    const density = 1 - 0.76 * page;
    const count = Math.min(650, Math.max(150, Math.round((w * h) / 2400)));
    for (const dot of dots.slice(0, count)) {
      const visibility = Math.min(1, (density - dot.rank) * 18 + 1);
      if (visibility <= 0) continue;
      const x = (dot.x * w + Math.sin(dot.y * 60 + y * 0.0008) * 18 + w) % w;
      const py = (dot.y * h + y * (0.025 + 0.09 * dot.z)) % h;
      ctx.globalAlpha = fade * visibility * (0.14 + 0.28 * dot.z);
      ctx.beginPath();
      ctx.arc(x, py, 0.55 + dot.z * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const observer = new MutationObserver(() =>
    draw(last[0]!, last[1]!, last[2]!),
  );
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return {
    draw,
    dispose() {
      observer.disconnect();
      canvas.remove();
    },
  };
}
