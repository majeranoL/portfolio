import { MatrixText } from "./MatrixText";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  SquareTerminal,
  X,
} from "lucide-react";
import { certifications } from "../lib/content";
type Credential = (typeof certifications)[number];
function Badge({ item }: { item: Credential }) {
  return (
    <span className="emblem" aria-hidden="true">
      {item.image ? <img src={item.image} alt="" /> : <SquareTerminal />}
    </span>
  );
}

function track(e: PointerEvent<HTMLElement>) {
  if (
    e.pointerType === "touch" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = e.clientX - r.left,
    y = e.clientY - r.top;
  el.style.setProperty("--px", x + "px");
  el.style.setProperty("--py", y + "px");
  el.style.setProperty("--dx", String(x / r.width - 0.5));
  el.style.setProperty("--dy", String(y / r.height - 0.5));
}

function Card({
  item,
  index,
  open,
}: {
  item: Credential;
  index: number;
  open: (rect: DOMRect) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const button = ref.current;
    if (
      !button ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.IntersectionObserver
    )
      return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const delay = index * 75;
        button.animate(
          [
            { opacity: 0, transform: "translateY(14px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 380, delay, fill: "backwards", easing: "ease-out" },
        );
      },
      { threshold: 0.12 },
    );
    observer.observe(button);
    return () => {
      observer.disconnect();
    };
  }, [item, index]);
  return (
    <button
      ref={ref}
      className="credential"
      aria-haspopup="dialog"
      onPointerMove={track}
      onClick={(event) => open(event.currentTarget.getBoundingClientRect())}
    >
      <Badge item={item} />
      <span className="cert-copy">
        <small>
          {item.issuer} · {item.issued}
        </small>
        <strong>
          <MatrixText delay={index * 75}>{item.name}</MatrixText>
        </strong>
        <span className="cert-action">
          View details <ArrowUpRight />
        </span>
      </span>
    </button>
  );
}

export function Certifications() {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const item = certifications[index] ?? certifications[0];
  const id = new URL(item.url).pathname.split("/")[2];
  function move(n: number) {
    setIndex((i) => (i + n + certifications.length) % certifications.length);
  }
  return (
    <section
      id="certifications"
      className="section container"
      aria-labelledby="cert-title"
    >
      <h2 id="cert-title">
        <MatrixText>Certifications.</MatrixText>
      </h2>
      <div className="grid">
        {certifications.map((c, i) => (
          <Card
            item={c}
            index={i}
            key={c.url}
            open={(r) => {
              setIndex(i);
              const d = dialog.current;
              if (!d) return;
              d.showModal();
              if (
                r &&
                !matchMedia("(prefers-reduced-motion: reduce)").matches
              ) {
                const dest = d.getBoundingClientRect();
                const x = r.left + r.width / 2 - dest.left - dest.width / 2;
                const y = r.top + r.height / 2 - dest.top - dest.height / 2;
                d.animate(
                  [
                    {
                      transform: `translate(${x}px,${y}px) scale(.6)`,
                      opacity: 0,
                    },
                    { transform: "none", opacity: 1 },
                  ],
                  { duration: 300, easing: "cubic-bezier(.2,.8,.2,1)" },
                );
              }
            }}
          />
        ))}
      </div>
      <dialog
        className="cert-dialog"
        ref={dialog}
        aria-labelledby="credential-name"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
        onTouchStart={(e) => {
          const p = e.touches[0];
          start.current =
            p && e.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null;
        }}
        onTouchEnd={(e) => {
          const p = e.changedTouches[0],
            s = start.current;
          start.current = null;
          if (!s || !p) return;
          const delta = p.clientX - s.x;
          if (
            Math.abs(delta) > 55 &&
            Math.abs(delta) > 1.5 * Math.abs(p.clientY - s.y)
          )
            move(delta < 0 ? 1 : -1);
        }}
      >
        <div className="cert-panel">
          <button
            className="cert-close"
            aria-label="Close credential"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <div aria-live="polite" aria-atomic="true">
            <Badge item={item} />
            <h3 id="credential-name">
              <MatrixText>{item.name}</MatrixText>
            </h3>
            <p>
              {item.issuer} · {item.issued}
            </p>
            <small>{item.image ? "Credly badge ID" : "Credential ID"}</small>
            <code>{id}</code>
          </div>
          <a
            className="verify"
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            onPointerMove={track}
          >
            Verify on {item.image ? "Credly" : "Claude Academy"}{" "}
            <ArrowUpRight />
          </a>
          <div className="cert-controls">
            <button aria-label="Previous credential" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <small>
              {index + 1} / {certifications.length}
            </small>
            <button aria-label="Next credential" onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
