import { MatrixText } from "./MatrixText";
import { site, education } from "../lib/content";
import { Terminal } from "./Terminal";

export function About() {
  const school = education[0];
  return (
    <section className="section container" id="about">
      <h2>
        <MatrixText>About me.</MatrixText>
      </h2>
      <div className="grid">
        <div>
          <h3>
            <MatrixText>{site.about.headline}</MatrixText>
          </h3>
          <p>{site.about.paragraph}</p>
          <p>
            I’m exploring how AI can help people sort through reports and decide
            which ones need a closer look.
          </p>
        </div>
        <div>
          <Terminal />
          <small>Type help to explore my portfolio.</small>
        </div>
      </div>
      <div className="education">
        <div>
          <strong>
            <MatrixText>{school.degree}</MatrixText>
          </strong>
          <p>{school.institution}</p>
        </div>
      </div>
    </section>
  );
}
