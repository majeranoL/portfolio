import { Recognition, Tools } from "./components/Hiring";
import { MatrixText } from "./components/MatrixText";
import { useScrollEffects } from "./hooks/useScrollEffects";
import { Certifications } from "./components/Certifications";
import { useTheme } from "./hooks/useTheme";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Projects } from "./components/Projects";
import { Experience } from "./components/Experience";
import { Stack } from "./components/Stack";
import { About } from "./components/About";
import { GitHub } from "./components/GitHub";
import { site, resume } from "./lib/content";
import { ArrowUpRight, ArrowUp } from "lucide-react";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/doto/index.css";
import "./styles/tokens.css";
import "./styles/app.css";
import "./styles/credentials.css";
import "./styles/scroll.css";
import "./styles/hiring.css";
export default function App() {
  const theme = useTheme();
  useScrollEffects();
  return (
    <>
      <Nav {...theme} />
      <main>
        <Hero />
        <Projects />
        <Experience />
        <Stack />
        <Recognition />
        <Certifications />
        <About />
        <GitHub />
      </main>
      <footer className="section container" id="contact">
        <h2>
          <MatrixText>Let’s build something together.</MatrixText>
        </h2>
        <p>
          Based in the Philippines (UTC+8). Open to remote software engineering
          roles and freelance projects.
        </p>
        <a className="email" href={"mailto:" + site.email}>
          {site.email} <ArrowUpRight />
        </a>
        <Tools />
        <div className="links">
          {site.contact.socials.slice(0, 2).map((s) => (
            <a key={s.label} href={s.url}>
              {s.label}
            </a>
          ))}
          <a href={resume.path} download>
            Résumé
          </a>
          <a href="#top" aria-label="Back to top">
            <ArrowUp />
          </a>
        </div>
      </footer>
    </>
  );
}
