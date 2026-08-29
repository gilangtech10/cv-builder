import { randomUUID } from "./ids";
import type {
  Basics,
  Resume,
  ResumeSettings,
  Section,
  SectionKind,
  TemplateId,
} from "./types";

export function uid(): string {
  return randomUUID();
}

export const DEFAULT_SETTINGS: ResumeSettings = {
  template: "modern",
  accentColor: "#2563eb",
  fontScale: 1,
};

export function emptyBasics(): Basics {
  return {
    fullName: "",
    headline: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    linkedin: "",
    github: "",
    summary: "",
  };
}

const DEFAULT_TITLES: Partial<Record<SectionKind, string>> = {
  experience: "Work Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  languages: "Languages",
};

export function createSection(kind: SectionKind, title?: string): Section {
  const base = {
    id: uid(),
    title: title ?? DEFAULT_TITLES[kind] ?? "Section",
    visible: true,
  };
  switch (kind) {
    case "experience":
      return { ...base, kind, items: [] };
    case "education":
      return { ...base, kind, items: [] };
    case "skills":
      return { ...base, kind, items: [] };
    case "projects":
      return { ...base, kind, items: [] };
    case "certifications":
      return { ...base, kind, items: [] };
    case "languages":
      return { ...base, kind, items: [] };
    case "custom":
      return { ...base, kind, items: [] };
  }
}

export function defaultSections(): Section[] {
  return [
    createSection("experience"),
    createSection("education"),
    createSection("skills"),
  ];
}

export function createResume(opts?: {
  name?: string;
  from?: Resume;
  template?: TemplateId;
}): Resume {
  const now = new Date().toISOString();
  if (opts?.from) {
    const copy = structuredClone(opts.from) as Resume;
    copy.id = uid();
    copy.name = opts.name ?? `${copy.name} copy`;
    copy.createdAt = now;
    copy.updatedAt = now;
    // Regenerate section/item ids so versions stay independent.
    for (const s of copy.sections) {
      s.id = uid();
      s.items = s.items.map((it) => ({ ...it, id: uid() })) as typeof s.items;
    }
    return copy;
  }
  return {
    schemaVersion: 1,
    id: uid(),
    name: opts?.name ?? "Untitled CV",
    targetRole: "",
    basics: emptyBasics(),
    sections: defaultSections(),
    settings: { ...DEFAULT_SETTINGS, template: opts?.template ?? DEFAULT_SETTINGS.template },
    jobDescription: "",
    createdAt: now,
    updatedAt: now,
  };
}

/** Defensive normaliser for JSON loaded from storage or imported files. */
export function normalizeResume(input: unknown): Resume {
  const r = (input ?? {}) as Partial<Resume>;
  const resume: Resume = {
    schemaVersion: 1,
    id: typeof r.id === "string" && r.id ? r.id : uid(),
    name: typeof r.name === "string" && r.name ? r.name : "Untitled CV",
    targetRole: typeof r.targetRole === "string" ? r.targetRole : "",
    basics: { ...emptyBasics(), ...(r.basics ?? {}) },
    sections: Array.isArray(r.sections) ? r.sections : defaultSections(),
    settings: {
      ...DEFAULT_SETTINGS,
      ...(r.settings ?? {}),
    },
    jobDescription: typeof r.jobDescription === "string" ? r.jobDescription : "",
    createdAt: r.createdAt ?? new Date().toISOString(),
    updatedAt: r.updatedAt ?? new Date().toISOString(),
  };
  if (!Array.isArray(resume.sections) || resume.sections.length === 0) {
    resume.sections = defaultSections();
  }
  return resume;
}
