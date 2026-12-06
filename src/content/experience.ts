export type Experience = {
  company: string;
  role: string;
  start: string;
  end: string;
  location: string;
  points: string[];
};

export const experience: Experience[] = [
  {
    company: "Hitachi Vantara",
    role: "Data Governance Analyst",
    start: "Aug 2026",
    end: "Present",
    location: "Hyderabad",
    points: [
      "Supported Enterprise Data Governance and Master Data Management initiatives to enhance data quality.",
      "Collaborated with cross-functional teams to maintain accurate and consistent enterprise data.",
      "Built hands-on knowledge of enterprise systems and business processes to improve data management.",
    ],
  },
  {
    company: "One78 Sabbpe Technology Solutions",
    role: "Full Stack Engineer",
    start: "Jan 2026",
    end: "May 2026",
    location: "Bengaluru",
    points: [
      "Built and enhanced production web applications using Spring Boot, React and PostgreSQL.",
      "Implemented secure authentication and authorization workflows using JWT-based systems.",
      "Developed REST APIs and integrated frontend-backend workflows.",
    ],
  },
  {
    company: "Indobox Inc",
    role: "Full-stack Developer",
    start: "Aug 2025",
    end: "Dec 2025",
    location: "Hyderabad",
    points: [
      "Contributed to IndiGate, a Japan–India talent connectivity platform.",
      "Built scalable frontend and backend features supporting international user workflows.",
    ],
  },
  {
    company: "EDODWAJA",
    role: "Junior Software Developer",
    start: "Apr 2025",
    end: "Aug 2025",
    location: "Hyderabad",
    points: ["[ADD]"],
  },
  {
    company: "WintageKart Retailing Services LLP",
    role: "Web Developer",
    start: "Oct 2024",
    end: "Apr 2025",
    location: "Hyderabad",
    points: ["[ADD]"],
  },
  {
    company: "Algorand Technologies",
    role: "Algorand Blockchain Lead",
    start: "Apr 2024",
    end: "Aug 2025",
    location: "Hyderabad",
    points: ["[ADD]"],
  },
  {
    company: "People+ai",
    role: "Intern",
    start: "Jan 2023",
    end: "May 2023",
    location: "Bengaluru",
    points: [
      "Built Node.js and Express.js backend APIs supporting AI-driven features.",
      "Integrated OpenAI APIs (GPT-4, embeddings) and custom ML models for content generation and automation.",
      "Optimised database access and added caching, achieving 40% faster response times.",
      "Designed automated logging, monitoring and alerting for production reliability.",
    ],
  },
];
