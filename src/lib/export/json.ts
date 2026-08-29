import type { Resume } from "@/lib/resume/types";
import { normalizeResume } from "@/lib/resume/defaults";
import { cvFileName, downloadBlob } from "./download";

/** Download the structured JSON that is the single source of truth for a CV. */
export function exportJson(resume: Resume): void {
  const json = JSON.stringify(resume, null, 2);
  downloadBlob(new Blob([json], { type: "application/json" }), cvFileName(resume, "json"));
}

/** Parse an imported JSON file into a normalized Resume (throws on bad input). */
export function parseResumeJson(text: string): Resume {
  const data = JSON.parse(text);
  const normalized = normalizeResume(data);
  // Basic shape check.
  if (!normalized.basics || !Array.isArray(normalized.sections)) {
    throw new Error("Not a valid CV Builder JSON file.");
  }
  return normalized;
}
