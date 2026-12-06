export const name = "Sai Vamshi";
export const title = "Software Engineer";
export const location = "Hyderabad, India";

export const links = {
  github: "https://github.com/saivamshi4121",
  linkedin: "https://www.linkedin.com/in/saivamshiwebdev",
  instagram: "https://www.instagram.com/saiarchive.xyz/",
  email: "[ADD]",
};

export const preview = {
  label: "Code & Light",
  subtitle: `${title} · ${location}`,
  themeButton: "Switch theme",
  metadataTitle: `${name} | Code & Light`,
  metadataDescription: `${title} and photographer based in ${location}.`,
};

export const description = "Software engineer and photographer based in Hyderabad.";

export const chrome = {
  navigation: "Main navigation",
  skip: "Skip to content",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  themeLabel: "Use Frames light theme",
  code: "Code",
  frames: "Frames",
  footerLine: "Code & light.",
  social: { github: "GitHub", linkedin: "LinkedIn", instagram: "Instagram", email: "Email" },
  copyright: (year: number) => `© ${year} ${name}`,
};

export const sections = {
  work: { href: "/work", title: "Work", description: "Selected software projects." },
  photography: { href: "/photography", title: "Photography", description: "Selected photographs and collections." },
  about: { href: "/about", title: "About", description: `${title} and photographer based in ${location}.` },
  contact: { href: "/contact", title: "Contact", description: "Get in touch with Sai Vamshi." },
};


export const hero = {
  label: "Software engineer · Photographer",
  software: "I build software.",
  photographyPrefix: "I make",
  photographs: "photographs.",
  lead: "Based in Hyderabad, I build web applications and make photographs of the people and places around me.",
  work: { href: sections.work.href, label: "See the work" },
  frames: { href: sections.photography.href, label: "See the frames" },
  tracking: "AF-C · TRACKING",
  locked: "AF-C · LOCKED",
  scroll: "Scroll",
  meter: { home: "Home", footer: "Footer" },
};

export const headline = "Software Engineer | Full-Stack, AI Systems & Developer Tools";

export const about = [
  "I'm Sai Vamshi, a software engineer in Hyderabad who likes building products from zero to one: full-stack web apps, AI-powered tools and blockchain contracts.",
  "My day job is Data Governance at Hitachi Vantara, where I work on enterprise data quality. Outside work I build my own products end to end, take part in hackathons and AI innovation programs, and write smart contracts on Algorand.",
  "Photography is how I keep memories. I shoot all kinds of subjects, and I like trying new things, new angles, new light, new ideas, just to see what happens",
];

export const availability = "[ADD: e.g. Open to freelance and collaborations]";

export const aboutCopy = {
  label: "03 · About",
  heading: "Same habit,",
  emphasis: "two tools.",
  portraitAlt: `Portrait of ${name}`,
  roll: "THE ROLL",
  details: "Details",
  certifications: "Certifications",
  photography: "Photography",
  frames: "See all frames →",
  contact: "Get in touch →",
};
