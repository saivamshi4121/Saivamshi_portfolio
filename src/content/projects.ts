export type Project = {
  slug: string;
  title: string;
  tagline: string;
  category: "Full-stack" | "Blockchain" | "AI" | "DevOps" | "Desktop" | "Mobile";
  stack: string[];
  role: string;
  builtSolo?: boolean;
  scope?: string;
  year: string;
  repos: { label: string; url: string }[];
  demo?: string;
};

export const projects: Project[] = [
  {
    slug: "swayamsevak-connect",
    title: "Swayamsevak Connect",
    tagline: "A community platform where members discover local branches, events and resources, and admins manage them.",
    category: "Full-stack",
    stack: ["React", "Node.js", "Express", "MongoDB"],
    role: "Product builder",
    builtSolo: true,
    scope: "Design · Frontend · API · Auth · Deploy",
    year: "2025",
    repos: [
      { label: "Frontend", url: "https://github.com/saivamshi4121/swayamsevak_connect_frontend" },
      { label: "Backend", url: "https://github.com/saivamshi4121/swayamsevak-backend" },
    ],
    demo: "https://swayamsevak-connect.onrender.com/",
  },
  {
    slug: "skillverse",
    title: "SkillVerse",
    tagline: "A skill-exchange platform built around the Algorand blockchain.",
    category: "Blockchain",
    stack: ["JavaScript", "Algorand"],
    role: "Product builder",
    builtSolo: true,
    scope: "Frontend · API · Algorand smart contracts",
    year: "2025",
    repos: [
      { label: "Frontend", url: "https://github.com/saivamshi4121/skill-verse-frontend" },
      { label: "Backend", url: "https://github.com/saivamshi4121/skill-verse-backend" },
      { label: "Smart contracts", url: "https://github.com/saivamshi4121/algorand-skillverse" },
    ],
  },
  {
    slug: "iac-fv",
    title: "IaC-FV",
    tagline: "Automates formatting and validation of Infrastructure as Code scripts, built for beginners and student teams.",
    category: "DevOps",
    stack: ["TypeScript"],
    role: "Product builder",
    builtSolo: true,
    scope: "[ADD]",
    year: "2025",
    repos: [{ label: "Repository", url: "https://github.com/saivamshi4121/iac-fv" }],
    demo: "https://iacfv.vercel.app",
  },
  {
    slug: "opssage-ai",
    title: "OpsSage AI",
    tagline: "Turns fragmented incident data into insight by finding patterns, root causes and learning from past fixes.",
    category: "AI",
    stack: ["Python", "FastAPI", "React", "TypeScript", "Redis", "SQLite", "PostgreSQL", "Sentence Transformers", "Anthropic Claude"],
    role: "Product builder",
    builtSolo: true,
    scope: "[ADD]",
    year: "2026",
    repos: [{ label: "Repository", url: "https://github.com/saivamshi4121/opssage_ai" }],
  },
  {
    slug: "mino",
    title: "Mino",
    tagline: "A Dynamic Island for Windows.",
    category: "Desktop",
    stack: ["Electron", "React", "TypeScript", "Vite", "XState", "Framer Motion", "Vosk", "WebAssembly"],
    role: "Product builder",
    builtSolo: true,
    scope: "[ADD]",
    year: "2026",
    repos: [{ label: "Repository", url: "https://github.com/saivamshi4121/Mino" }],
  },
  {
    slug: "learnorbit",
    title: "LearnOrbit",
    tagline: "A learning platform with AI-assisted course authoring, discovery feeds, and progress tracking.",
    category: "Full-stack",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Node.js", "Express", "PostgreSQL", "Prisma", "BullMQ", "Redis", "Google Gemini"],
    role: "Product builder",
    builtSolo: true,
    scope: "[ADD]",
    year: "2026",
    repos: [{ label: "Repository", url: "https://github.com/saivamshi4121/learnorbit" }],
    demo: "https://learnorbit-azure.vercel.app",
  },
  {
    slug: "expense-tracker",
    title: "Expense Tracker",
    tagline: "An Android expense tracker that brings cash, digital payments, and daily closeout into one workflow.",
    category: "Mobile",
    stack: ["React Native", "Expo", "TypeScript", "SQLite", "Kotlin", "Supabase Auth"],
    role: "Product builder",
    scope: "[ADD]",
    year: "2026",
    repos: [{ label: "Repository", url: "https://github.com/saivamshi4121/Expense_tracker" }],
  },
];

export const workCopy = {
  title: "Work",
  label: "01 · Software",
  heading: "Seven projects,",
  emphasis: "shot end to end.",
  all: "All",
  filters: "Filter projects",
  fields: { stack: "Stack", role: "Role", year: "Year" },
  demo: "Live demo",
};
