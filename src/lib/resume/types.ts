/**
 * Structured JSON resume schema — the single source of truth for all CV data.
 * Presentation (templates, PDF/DOCX exporters) reads this shape; nothing else
 * may store resume content.
 */

export type SectionKind =
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "custom";

export type TemplateId = "classic" | "modern" | "minimal";

export interface Basics {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  summary: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string; // ignored when current === true
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  startDate: string;
  endDate: string;
  detail: string; // GPA, honours, relevant coursework...
}

export interface SkillGroup {
  id: string;
  name: string; // e.g. "Languages", "Frameworks"
  skills: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  link: string;
  date: string;
  description: string;
  highlights: string[];
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface CustomItem {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  description: string;
}

interface SectionBase<K extends SectionKind, T> {
  id: string;
  kind: K;
  title: string;
  visible: boolean;
  items: T[];
}

export type Section =
  | SectionBase<"experience", ExperienceItem>
  | SectionBase<"education", EducationItem>
  | SectionBase<"skills", SkillGroup>
  | SectionBase<"projects", ProjectItem>
  | SectionBase<"certifications", CertificationItem>
  | SectionBase<"languages", LanguageItem>
  | SectionBase<"custom", CustomItem>;

export interface ResumeSettings {
  template: TemplateId;
  accentColor: string;
  fontScale: number; // 0.85 – 1.15
}

export interface Resume {
  schemaVersion: 1;
  id: string;
  /** Display name of this CV version, e.g. "Frontend — Acme Corp". */
  name: string;
  targetRole: string;
  basics: Basics;
  /** Order of this array is the render order on the CV. */
  sections: Section[];
  settings: ResumeSettings;
  /** Pasted job description used for tailoring / ATS analysis. */
  jobDescription: string;
  createdAt: string;
  updatedAt: string;
}

export const SECTION_KIND_LABELS: Record<SectionKind, string> = {
  experience: "Work Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  languages: "Languages",
  custom: "Custom Section",
};

export function getSection(resume: Resume, kind: SectionKind): Section | undefined {
  return resume.sections.find((s) => s.kind === kind);
}
