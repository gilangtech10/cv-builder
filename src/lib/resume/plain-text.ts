import type { Resume } from "./types";

/**
 * Flatten a resume into plain text. Used by the ATS scorer (keyword matching)
 * and by AI prompts so they always operate on the real structured data.
 */
export function resumeToPlainText(resume: Resume): string {
  const parts: string[] = [];
  const b = resume.basics;
  parts.push([b.fullName, b.headline, b.location].filter(Boolean).join(" — "));
  parts.push([b.email, b.phone, b.website, b.linkedin, b.github].filter(Boolean).join(" | "));
  if (b.summary) parts.push(b.summary);

  for (const section of resume.sections) {
    if (!section.visible) continue;
    parts.push(section.title);
    const items = section.items as unknown as Record<string, unknown>[];
    for (const item of items) {
      for (const [key, value] of Object.entries(item)) {
        if (key === "id" || key === "current") continue;
        if (typeof value === "string" && value.trim()) parts.push(value.trim());
        else if (Array.isArray(value)) parts.push(...(value as string[]).filter(Boolean));
      }
    }
  }
  return parts.join("\n");
}

export function dateRange(start: string, end: string, current?: boolean): string {
  const right = current ? "Present" : end;
  if (start && right) return `${start} — ${right}`;
  return start || right || "";
}
