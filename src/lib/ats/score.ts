import { extractKeywords, type Keyword } from "./keywords";
import { resumeToPlainText } from "@/lib/resume/plain-text";
import type { Resume } from "@/lib/resume/types";

export interface AtsCheck {
  label: string;
  ok: boolean;
  hint?: string;
}

export interface AtsResult {
  /** 0–100 overall score. */
  score: number;
  keywordScore: number; // 0–100
  matched: Keyword[];
  missing: Keyword[];
  checks: AtsCheck[];
}

function normalizeForMatch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./&\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function keywordPresent(term: string, haystack: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|\\s)${escaped}(\\s|$)`).test(haystack);
}

function buildChecks(resume: Resume): AtsCheck[] {
  const b = resume.basics;
  const expSections = resume.sections.filter((s) => s.kind === "experience" && s.visible);
  const bullets = expSections.flatMap((s) =>
    s.items.flatMap((it) => (it as { bullets?: string[] }).bullets ?? [])
  );
  return [
    {
      label: "Contact email present",
      ok: Boolean(b.email.trim()),
      hint: "ATS parsers look for an email in the header.",
    },
    {
      label: "Phone number present",
      ok: Boolean(b.phone.trim()),
    },
    {
      label: "Professional summary present",
      ok: b.summary.trim().length >= 80,
      hint: "Write at least 2–3 sentences summarising your profile.",
    },
    {
      label: "Work experience has detailed bullets",
      ok: bullets.length >= 3,
      hint: "Aim for 3–5 achievement bullets per role.",
    },
    {
      label: "Bullets include measurable results",
      ok: bullets.some((bl) => /\d/.test(bl)),
      hint: "Add numbers: %, time saved, revenue, team size.",
    },
    {
      label: "Skills section present",
      ok: resume.sections.some((s) => s.kind === "skills" && s.visible && s.items.length > 0),
    },
  ];
}

export function analyzeAts(resume: Resume, jobDescription: string): AtsResult {
  const keywords = extractKeywords(jobDescription);
  const resumeText = normalizeForMatch(resumeToPlainText(resume));

  const matched: Keyword[] = [];
  const missing: Keyword[] = [];
  for (const kw of keywords) {
    (keywordPresent(kw.term, resumeText) ? matched : missing).push(kw);
  }

  const totalWeight = keywords.reduce((sum, k) => sum + k.weight, 0);
  const matchedWeight = matched.reduce((sum, k) => sum + k.weight, 0);
  const keywordScore =
    totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 100) : 0;

  const checks = buildChecks(resume);
  const checksScore =
    checks.length > 0
      ? Math.round((checks.filter((c) => c.ok).length / checks.length) * 100)
      : 100;

  // If no JD is provided the score reflects format checks only.
  const score = keywords.length
    ? Math.round(keywordScore * 0.75 + checksScore * 0.25)
    : checksScore;

  return { score, keywordScore, matched, missing, checks };
}

export function scoreLabel(score: number): { label: string; tone: "good" | "ok" | "bad" } {
  if (score >= 75) return { label: "Strong match", tone: "good" };
  if (score >= 50) return { label: "Needs tuning", tone: "ok" };
  return { label: "Weak match", tone: "bad" };
}
