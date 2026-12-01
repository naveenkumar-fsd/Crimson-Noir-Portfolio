/** Types for everything in src/data/portfolio.ts. */

export type SkillIconName =
  | "react"
  | "java"
  | "spring"
  | "database"
  | "typescript"
  | "javascript"
  | "api"
  | "tailwind"
  | "git"
  | "three"
  | "html"
  | "css"
  | "bootstrap"
  | "docker"
  | "postman"
  | "gsap"
  | "sql"
  | "problem-solving"
  | "teamwork"
  | "adaptability"
  | "learning"
  | "time-management"
  | "analytical";

export type ProjectEnvName =
  | "solar" | "workflow" | "watch" | "ledger"
  | "property" | "estate" | "fitness" | "service" | "studio" | "developer";

export interface NavLink {
  label: string;
  /** Must match a section id, e.g. "#about" */
  href: string;
  id: string;
}

export interface Skill {
  id: string;
  name: string;
  category:
  | "Frontend"
  | "Backend"
  | "Database"
  | "Tools"
  | "3D Web"
  | "Professional";
  /** Short, factual description of the technology (never a proficiency claim) */
  description: string;
  /** Concepts that belong to the technology */
  keywords: string[];
  icon: SkillIconName;
}

export interface Project {
  id: string;
  title: string;
  /** Visual environment used on the Projects stage */
  env: ProjectEnvName;
  tagline: string;
  /** Leave "" if not yet written — it is hidden in production. */
  description: string;
  /** Only technologies you are certain about. Empty = hidden. */
  technologies: string[];
  /** Only features that really exist in the project source. Empty = hidden. */
  features: string[];
  /** What YOU personally built. Empty = hidden. */
  contribution?: string;
  /** A real technical challenge, if you want to describe one. */
  challenge?: string;
  githubUrl?: string;
  liveUrl?: string;
  /** true = copy came from the approved design reference and should be double-checked by the owner */
  confirm?: boolean;
}

export interface JourneyStep {
  id: string;
  label: string;
  title: string;
  subtitle?: string;
  detail: string;
  /** e.g. "2021 — 2025". Leave undefined until verified; never guessed. */
  period?: string;
  tags?: string[];
}

export interface Portfolio {
  name: string;
  role: string;
  location: string;
  version: string;
  /** "" until set — the UI then shows a clearly marked placeholder instead of a fake address */
  email: string;
  socialLinks: { github: string; linkedin: string };
  resumeUrl: string;
  resumeFileName: string;
  navLinks: NavLink[];
  hero: { headline: string; intro: string; status: string };
  about: {
    heading: string[];
    paragraphs: string[];
    facts: { label: string; value: string }[];
    portrait: { src: string; alt: string };
  };
  skills: Skill[];
  projects: Project[];
  journey: JourneyStep[];
  contact: { heading: string[]; text: string; subject: string; body: string; available: string };
}
