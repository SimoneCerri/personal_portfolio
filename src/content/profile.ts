// Public profile content (from the CV). No phone number or private email here.

export const profile = {
  name: "Simone Cerri",
  handle: "ScorpioN",
  role: "Full Stack Developer",
  location: "Pisa, Italy · open to remote",
  headline:
    "I build back offices, integrations and the interfaces on top of them: PHP/Laravel and MySQL underneath, Vue and React on the surface.",
  intro: [
    "Full stack developer working on a real ERP every day: refactoring PHP and high-volume MySQL, moving legacy data with idempotent ETL pipelines and keeping a live sync with Odoo running without manual data entry.",
    "Before that I trained as a full stack developer at Boolean (700 hours), built client landing pages as a freelancer and spent six months as project manager, coordinating milestones and external partners. I like systems that talk to each other, and interfaces that make them feel simple.",
  ],
  availability:
    "Looking for a full stack or backend role (remote or Tuscany). Also open to freelance work: landing pages, back offices and integrations for small businesses.",
  links: {
    github: "https://github.com/SimoneCerri",
    linkedin: "https://www.linkedin.com/in/simone-cerri-5b6146b2/",
  },
  // Split on purpose: EmailLink joins it in the browser so it is not in the static HTML.
  email: { user: "simone.cerri1994", domain: "gmail.com" },
} as const;

export type ExperienceItem = {
  period: string;
  role: string;
  company: string;
  place: string;
  points: string[];
};

export const experience: ExperienceItem[] = [
  {
    period: "May 2025 – present",
    role: "Full Stack Developer",
    company: "9DOT",
    place: "Navacchio (PI)",
    points: [
      "Refactored core PHP back-end logic and optimised high-volume MySQL queries on the internal ERP.",
      "Built an idempotent ETL pipeline to migrate and clean legacy inventory and operations data.",
      "Engineered the ERP ⇄ Odoo sync over XML-RPC (nightly scheduled jobs plus real-time updates) with product auto-discovery and serial-number tracking.",
      "Rebuilding the platform as Storm 2.0: Laravel 11, Inertia and React, with role-based access.",
      "Project manager for 6 months: milestones, cross-team commitments and external partners.",
    ],
  },
  {
    period: "Jan 2025 – Feb 2025",
    role: "Web Developer",
    company: "Freelance",
    place: "Remote",
    points: [
      "Vue.js landing page for a real estate services client, aligned with their brand and lead-generation goals.",
      "Component-based structure and CSS nesting for performance and easy maintenance.",
    ],
  },
  {
    period: "Jan 2024 – Jul 2024",
    role: "Full Stack Web Developer (700 h course)",
    company: "Boolean",
    place: "Remote",
    points: [
      "HTML, CSS, JavaScript, PHP, MySQL, Vue, Vite and Laravel through daily projects and code reviews.",
      "Team project managed with GitHub issues: a doctors' platform with payments, Laravel back office and Vue front office.",
    ],
  },
];

export const education = [
  { title: "Telecommunications Engineering studies", place: "University of Pisa" },
  { title: "Diploma in Telecommunications", place: "ITIS L. Da Vinci, 2008 – 2013" },
];

export const skills: { group: string; items: string[] }[] = [
  {
    group: "back end",
    items: ["PHP", "Laravel", "MySQL", "REST APIs", "Odoo XML-RPC", "ETL / data migration"],
  },
  {
    group: "front end",
    items: [
      "JavaScript",
      "TypeScript",
      "Vue 3",
      "React",
      "Inertia.js",
      "Next.js",
      "Tailwind CSS",
      "Sass",
    ],
  },
  {
    group: "tools",
    items: ["Git & GitHub", "Vite", "Vercel", "Postman", "Playwright", "Linux"],
  },
  {
    group: "ways of working",
    items: ["Project management", "Requirements with stakeholders", "Code review", "Documentation"],
  },
];

export const languages = [
  { name: "Italian", level: "native" },
  { name: "English", level: "C1" },
  { name: "Spanish", level: "A2" },
];

export const interests = ["MMA", "Motorcycles", "Gaming"];
