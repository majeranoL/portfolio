import { useEffect, useRef } from "react";

// Keep the original text in flow and accessible while the decorative layer decodes.
export function MatrixText({
  children,
  delay = 0,
}: {
  children: string;
  delay?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = ref.current;
    const layer = root?.querySelector<HTMLElement>("[aria-hidden]");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!root || !layer || motion.matches || !window.IntersectionObserver)
      return;
    let timer = 0;
    const finish = () => {
      clearTimeout(timer);
      root.removeAttribute("data-decoding");
      layer.textContent = "";
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        let step = 0;
        function tick() {
          if (!root || !layer || motion.matches || step >= 10) {
            finish();
            return;
          }
          const count = Math.ceil((children.length * step) / 10);
          layer.textContent =
            children.slice(0, count) +
            children
              .slice(count)
              .replace(/[a-z0-9]/gi, () => (Math.random() > 0.5 ? "·" : "+"));
          root.setAttribute("data-decoding", "");
          step++;
          timer = window.setTimeout(tick, 38);
        }
        timer = window.setTimeout(tick, delay);
      },
      { threshold: 0.1 },
    );
    observer.observe(root);
    motion.addEventListener("change", finish);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", finish);
      finish();
    };
  }, [children, delay]);
  return (
    <span className="matrix-text" ref={ref}>
      <span>{children}</span>
      <span aria-hidden="true" />
    </span>
  );
}
