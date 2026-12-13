import { MatrixText } from "./MatrixText";
import { experience, type ExperienceRole } from "../lib/content";
import { Reveal } from "./Reveal";

const employers = new Map<string, [ExperienceRole, ...ExperienceRole[]]>();

for (const role of experience) {
  const roles = employers.get(role.company);
  if (roles) roles.push(role);
  else employers.set(role.company, [role]);
}

export function Experience() {
  return (
    <section
      id="experience"
      className="section"
      aria-labelledby="experience-title"
    >
      <div className="container">
        <Reveal>
          <h2 id="experience-title" className="heading">
            <MatrixText>Experience</MatrixText>
          </h2>
        </Reveal>
        <div className="experience-list">
          {Array.from(employers.values(), (roles, index) => {
            const { company, companyUrl } = roles[0];
            return (
              <Reveal key={company} delay={index * 100}>
                <article className="experience-employer">
                  <h3 className="experience-company">
                    {companyUrl ? (
                      <a
                        className="experience-company-link"
                        href={companyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MatrixText>{company}</MatrixText>
                      </a>
                    ) : (
                      <MatrixText>{company}</MatrixText>
                    )}
                  </h3>
                  <ol className="experience-timeline">
                    {roles.map((role) => (
                      <li key={role.title} className="experience-item">
                        <header className="experience-head">
                          <h4 className="experience-title">
                            <MatrixText>{role.title}</MatrixText>
                          </h4>
                          <span className="experience-period">
                            {role.period}
                          </span>
                        </header>
                        {role.technologies && (
                          <p className="experience-technologies">
                            {role.technologies.join(" · ")}
                          </p>
                        )}
                        <ul className="experience-points">
                          {role.points.map((point) => (
                            <li key={point}>{point}</li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ol>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
