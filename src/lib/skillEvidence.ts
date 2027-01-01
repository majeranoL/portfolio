export const contexts = {
  community: "CommunityOS",
  cornerdesk: "Cornerdesk",
  rescue: "Animal 911",
  experience: "Xurpas",
  top: "Portfolio",
  practice: "Other work",
};
export type Context = keyof typeof contexts;
export const evidence: Record<string, Partial<Record<Context, string>>> = {
  React: {
    community: "Built resident and officer screens.",
    rescue: "Helped build the web dashboard for shelters.",
    top: "Built the interactive credential viewer and project cards.",
  },
  "Next.js": {
    practice:
      "Additional framework familiarity. The two featured web interfaces use React with Vite.",
  },
  TypeScript: {
    community: "Defined types across the React client and NestJS API.",
    cornerdesk: "Wrote the desktop app and its engine in TypeScript.",
    top: "Typed contribution data and the interactive 3D views.",
  },
  "Tailwind CSS": {
    community: "Styled the community portal’s React interface.",
  },
  "Three.js": {
    top: "Built the interactive particle torus and the GitHub contribution city.",
  },
  "Node.js": {
    community: "Ran the NestJS API on Node.js.",
    cornerdesk: "Built the local engine that starts and follows each AI agent.",
    top: "Wrote the build-time GitHub activity refresh script.",
  },
  NestJS: { community: "Built API modules and server-side permission checks." },
  Prisma: {
    community:
      "Modeled relationships between communities, residents, roles and permissions.",
  },
  PostgreSQL: {
    community:
      "Stored community records and role assignments in relational tables.",
  },
  MySQL: {
    practice:
      "Practiced relational queries and table design in database coursework.",
  },
  Android: {
    rescue:
      "Worked on capturing photos, descriptions and locations for rescue reports.",
  },
  Java: {
    rescue: "Implemented Android reporting features in Java.",
    practice: "Earned the IT Specialist – Java credential.",
  },
  Firebase: {
    rescue:
      "Connected reports and status updates across the Android app and shelter dashboard.",
  },
  SQLite: {
    practice:
      "Stored local account and registration data in an Android business center app.",
  },
  Frappe: {
    experience: "Created DocTypes and custom functions for business workflows.",
  },
  ERPNext: {
    experience: "Built reusable modules and investigated workflow defects.",
  },
  PayMongo: {
    community:
      "Integrated online dues payments and checked webhook signatures.",
  },
  "AI integration": {
    cornerdesk:
      "Connected Claude Code, Codex and API-based models so they can plan, build and check code as a team.",
    rescue:
      "Worked on repeat-report detection. The app also includes a pet care chatbot.",
  },
  "Functional testing": {
    experience:
      "Tested web and mobile features against the expected user workflows.",
  },
  "Regression testing": {
    experience:
      "Retested fixes and checked related workflows for unintended changes.",
  },
  "Test cases": {
    experience:
      "Executed 100+ test cases, and wrote test plans for individual features and end-to-end flows.",
  },
  Git: {
    cornerdesk:
      "Gave each change its own branch and worktree, kept apart until it is approved.",
    top: "Used a separate branch to develop and review this redesign.",
  },
  GitHub: {
    top: "Connected GitHub Pages, Actions and public contribution data.",
  },
  Docker: {
    experience: "Worked in a containerized Frappe development environment.",
  },
  Postman: { practice: "API testing tool in my development toolkit." },
};
