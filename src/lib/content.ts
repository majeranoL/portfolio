import communityPreview from "../assets/community.webp";
import animalPreview from "../assets/animal911.webp";
import cornerdeskPreview from "../assets/cornerdesk.webp";

export const site = {
  name: "Lian Karlo Majerano",
  role: "Software Engineer",
  status: "available for work",
  email: "majeranolian@gmail.com",
  phone: "+63 976 088 3045",
  whoami: {
    name: "$ whoami",
    lines: ["Software Engineer", "Started in software QA", "Built CommunityOS"],
  },
  about: {
    headline: "I started on the other side of the bug report.",
    paragraph:
      "In QA, I learned to follow a problem from the first click to the point where a user gets stuck. Today I use that same approach when I build software at Xurpas. I trace how data moves, test the edge cases, and check the fix against the original workflow.",
  },
  contact: {
    availability:
      "Based in Cavite, Philippines (GMT+8) · Response time < 24 hrs",
    socials: [
      {
        label: "LinkedIn",
        icon: "linkedin",
        url: "https://www.linkedin.com/in/lian-majerano/",
      },
      { label: "GitHub", icon: "github", url: "https://github.com/majeranoL" },
      {
        label: "Instagram",
        icon: "instagram",
        url: "https://www.instagram.com/lianmajerano_/",
      },
      {
        label: "Facebook",
        icon: "facebook",
        url: "https://www.facebook.com/zxcvb.4120",
      },
    ],
  },
  github: {
    user: "majeranoL",
    url: "https://github.com/majeranoL",
  },
  footer: {
    note: "~ fin",
  },
} as const;

export const facts = [
  ["2", "homeowners associations use CommunityOS"],
  ["50+", "custom ERPNext DocTypes across 5+ modules"],
  ["100+", "test cases executed in QA"],
] as const;

export const resume = {
  path: `${import.meta.env.BASE_URL}resume.pdf`,
  filename: "lian-majerano-resume.pdf",
} as const;

export const navLinks = [
  "Projects",
  "Experience",
  "Skills",
  "Certifications",
  "GitHub",
  "About",
  "Contact",
].map((label) => ({
  label,
  href: label === "Skills" ? "#stack" : "#" + label.toLowerCase(),
}));

export type ExperienceRole = {
  title: string;
  technologies?: readonly string[];
  company: string;
  companyUrl?: string;
  period: string;
  points: readonly string[];
};

export const experience: readonly ExperienceRole[] = [
  {
    title: "Software Engineer",
    technologies: ["Frappe Framework", "ERPNext"],
    company: "Xurpas Inc.",
    companyUrl: "https://xurpas.com",
    period: "Sep 2026 - Present",
    points: [
      "Built 5+ modules and 50+ custom DocTypes in ERPNext with the Frappe Framework, mostly for insurance, plus HR and accounting.",
      "Create DocTypes to define the fields and structure of business records, and write custom Frappe functions to implement workflow rules.",
      "Reproduce reported bugs, trace their causes in the code, and test fixes across affected workflows.",
    ],
  },
  {
    title: "Software Quality Assurance",
    company: "Xurpas Inc.",
    companyUrl: "https://xurpas.com",
    period: "Apr 2026 - Sep 2026",
    points: [
      "Wrote test plans and executed 100+ test cases on web and mobile releases, covering individual features and end-to-end user workflows.",
      "Performed functional and integration testing, documented defects, and worked with developers to track issues through resolution.",
      "Retested fixes and ran regression tests to check that changes preserved existing functionality.",
    ],
  },
  {
    title: "Software Quality Assurance Intern",
    company: "Xurpas Inc.",
    companyUrl: "https://xurpas.com",
    period: "Sep 2025 - Dec 2025",
    points: [
      "Created step-by-step user manuals for the MWSS system so participants could navigate the site and complete tasks during user testing.",
      "Tested the MWSS website across browsers and documented where its behavior differed from what users expected.",
      "Submitted bug tickets with steps to reproduce each issue and reported findings to the QA team.",
    ],
  },
  {
    title: "Hackathon Participant",
    company: "Byte Forward · Converge ICT Solutions",
    period: "Sep 2025",
    points: [
      "Worked with a student team to design, build, and pitch a prototype in 24 hours. We explored how small businesses could adopt affordable AI tools.",
    ],
  },
];

export const projects = [
  {
    id: "community",
    name: "CommunityOS",
    preview: communityPreview,
    previewAlt: "CommunityOS public landing page",
    role: "Sole developer",
    year: "2026",
    description:
      "I built a portal that 2 homeowners associations use. Residents can pay dues and file complaints, and HOA officers can manage records and publish updates.",
    problem:
      "Residents need a way to handle their own dues and requests. Officers need a wider view of the community, including vehicle and pet registries.",
    contribution:
      "I built both sides of the portal, from the React screens to the NestJS API. I used Prisma to model community records in PostgreSQL and integrated PayMongo for dues payments.",
    decision:
      "Hiding an officer’s menu would still leave the underlying API accessible. I added permission checks on the server so the API checks what each user can do.",
    challengeTitle: "Confirming payments",
    challenge:
      "A resident can close the payment page before returning to the portal. The backend checks the signature on PayMongo’s payment notifications so it can process a trusted update independently of the browser.",
    outcome:
      "Residents can start a dues payment online. Officers can manage community records and announcements through the same portal.",
    flow: ["React portal", "NestJS API", "Prisma · PostgreSQL"],
    branch: "PayMongo sends signed payment updates to the API.",
    stack: ["React", "TypeScript", "NestJS", "PostgreSQL", "PayMongo"],
    href: "https://github.com/majeranoL/CommunityOS",
    demo: "https://community-os-red.vercel.app",
    demoLabel: "Live demo",
  },
  {
    id: "cornerdesk",
    name: "Cornerdesk",
    preview: cornerdeskPreview,
    previewAlt:
      "Cornerdesk landing page, with three AI agents at work in a 3D office",
    role: "Open-source project · In development",
    year: "2026",
    description:
      "I’m building a desktop app where a team of AI agents plans, builds and checks code while you watch them work in a 3D office.",
    problem:
      "Using more than one AI coding tool means copying plans and review comments from one window to another, and explaining the same decisions again.",
    contribution:
      "I’m building the Electron app and the TypeScript engine that runs Claude Code and Codex. The agents share project notes, so what one learns carries into the next task.",
    decision:
      "An agent’s change shouldn’t reach your code before you see it. In a Git project, each change is built on its own branch in a separate worktree. By default, nothing is merged until you press Keep.",
    challengeTitle: "Handing work between agents",
    challenge:
      "An agent can reach its usage limit partway through a task. Every step saves a structured summary that is checked against a schema, so another agent can continue from it. If none is available, the run pauses and can be resumed.",
    outcome:
      "Version 0.2 is still in development and has no release yet, but you can run it from the source code. Automated tests cover each change on Windows and Linux, using stand-in AIs.",
    flow: ["Electron app", "Node.js engine", "Claude Code · Codex"],
    branch: "Each step’s summary goes to the next agent first.",
    stack: ["TypeScript", "Electron", "Node.js", "Claude Code", "Codex"],
    href: "https://github.com/majeranoL/Cornerdesk",
    demo: "https://majeranol.github.io/Cornerdesk/",
    demoLabel: "Website",
  },
  {
    id: "rescue",
    name: "Animal 911",
    preview: animalPreview,
    previewAlt: "Animal 911 public landing page",
    role: "Full-stack developer · Team capstone",
    year: "2026",
    description:
      "I helped build an Android app and a shelter dashboard so people can report animals in distress and follow each rescue.",
    problem:
      "A rescue team needs a location and a clear description of the animal. The person who filed the report also needs to know whether someone has responded.",
    contribution:
      "I worked on the Android reporting flow and the web dashboard for shelters. Our team connected the two through Firebase so a report and its status could travel between them.",
    decision:
      "We paired photos and descriptions with location data in the same report. Shelter staff can review the details together, and reporters can follow status changes on their phones.",
    challengeTitle: "Handling repeat reports",
    challenge:
      "Repeated submissions can make one incident look like several. I added a check that flags potential spam after three submissions from the same user. The flag signals a need for review.",
    outcome:
      "Our team connected reporting, rescue updates, and adoption requests in one system. Our paper, “Animal 911: A Smart Application for Animal Rescue,” was accepted at NiDS 2026.",
    flow: ["Android · Java", "Firebase", "React dashboard"],
    branch:
      "Shelter status updates flow back to the reporter through Firebase.",
    stack: ["Android", "Java", "Firebase", "React", "AI integration"],
    href: null,
    demo: "https://admin-kappa-silk.vercel.app",
    demoLabel: "Live demo",
  },
] as const;

export const stack = [
  ["Frontend", "React, Next.js, TypeScript, Tailwind CSS, Three.js"],
  ["Backend", "Node.js, NestJS, Prisma, PostgreSQL, MySQL"],
  ["Mobile", "Android, Java, Firebase, SQLite"],
  ["Business systems", "Frappe, ERPNext, PayMongo, AI integration"],
  ["Quality assurance", "Functional testing, Regression testing, Test cases"],
  ["Developer tools", "Git, GitHub, Docker, Postman"],
].map(([group = "", list = ""]) => ({
  group,
  items: list.split(", ").map((name) => ({ name })),
}));

export const education = [
  {
    degree: "Bachelor of Science in Information Technology",
    institution: "St. Dominic College of Asia",
    institutionUrl: "https://stdominiccollege.edu.ph",
    honors: "Dean's Lister (1st & 4th Year), Best in Capstone Project",
  },
] as const;

export const certifications = [
  {
    name: "Claude Academy: Claude Code in action",
    issuer: "Anthropic",
    issued: "Dec 2026",
    url: "https://academy.claude.com/verify/f0ff0e47dc50bc446f4c09a75629f32d",
    image: undefined,
  },
  {
    name: "Claude Academy: Claude Code 101",
    issuer: "Anthropic",
    issued: "Dec 2026",
    url: "https://academy.claude.com/verify/76e9997c57652eaf93892af6bce73a72",
    image: undefined,
  },
  {
    name: "IT Specialist - Java",
    issuer: "Certiport · Pearson VUE",
    issued: "May 2025",
    url: "https://www.credly.com/badges/71da8007-0000-4dd0-9368-57a133a001fd/public_url",
    image: import.meta.env.BASE_URL + "java-badge.png",
  },
  {
    name: "IT Specialist - Databases",
    issuer: "Certiport · Pearson VUE",
    issued: "May 2024",
    url: "https://www.credly.com/badges/b51478ca-63e9-49fc-860b-8e757baae983/public_url",
    image: import.meta.env.BASE_URL + "database-badge.png",
  },
] as const;
