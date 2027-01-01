import { MatrixText } from "./MatrixText";
import { ArrowDown, Download, MapPin, ArrowUpRight } from "lucide-react";
import { facts, resume } from "../lib/content";

// Offset contours form a single twisted loop.
const contours = Array.from({ length: 108 }, (_, i) => {
  const u = (i / 108) * Math.PI * 2;
  const points = Array.from({ length: 241 }, (_, j) => {
    const t = (j / 240) * Math.PI * 2;
    const r = 150 + 61 * Math.cos(u + 2 * t) + 25 * Math.cos(3 * t + 0.7);
    const x = r * Math.cos(t),
      y =
        r * Math.sin(t) * 0.69 +
        74 * Math.sin(u + 2 * t) +
        38 * Math.sin(3 * t);
    return [x.toFixed(1), y.toFixed(1)].join(",");
  });
  return <polyline key={i} points={points.join(" ")} />;
});
export function Hero() {
  return (
    <section id="top" className="container hero">
      <div className="intro">
        <div className="status">
          <i /> Open to software engineering roles
        </div>
        <h1>
          <MatrixText>Lian Majerano.</MatrixText>
        </h1>
        <p className="role">
          <MatrixText delay={90}>Software Engineer</MatrixText>
        </p>
        <div className="aiTrack">
          <MatrixText>Aspiring AI Engineer</MatrixText>
        </div>
        <p className="summary">
          I build ERPNext modules and custom software for web and mobile. My QA
          background helps me spot edge cases and test how people use what I
          build. I’m studying AI engineering by building tools that answer
          questions from documents.
        </p>
        <div className="actions">
          <a className="primary" href="#projects">
            Explore projects <ArrowDown />
          </a>
          <a href={resume.path} download={resume.filename}>
            <Download /> Resume
          </a>
          <a href="#contact">
            Contact me <ArrowUpRight />
          </a>
        </div>
        <small>
          <MapPin /> Cavite, Philippines <b>·</b> Open to remote work
        </small>
      </div>
      <dl className="facts">
        {facts.map(([value, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="art">
        <button
          type="button"
          className="burst-trigger"
          aria-label="Scatter particles"
          title="Click to scatter · Click again or move away to restore"
        />
        <button
          type="button"
          className="torus-sound"
          aria-label="Torus sound"
          aria-pressed="true"
        >
          Sound on
        </button>
        <canvas aria-hidden="true" width="620" height="620" />
        <svg aria-hidden="true" viewBox="-265 -265 530 530" fill="none">
          <defs>
            <linearGradient id="ink" x2="1" y2=".6">
              <stop stopColor="#777777" />
              <stop offset=".45" stopColor="#ffffff" />
              <stop offset=".72" stopColor="#bbbbbb" />
              <stop offset="1" stopColor="#666666" />
            </linearGradient>
          </defs>
          <g transform="rotate(-28)" stroke="url(#ink)" strokeWidth=".85">
            {contours}
          </g>
        </svg>
      </div>
    </section>
  );
}
