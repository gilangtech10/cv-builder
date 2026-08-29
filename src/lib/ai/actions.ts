import { chat, parseJsonResponse, AiError } from "./client";
import {
  AI_SYSTEM_PROMPT,
  bulletsPayload,
  summaryFactsPayload,
  tailorPayload,
} from "./prompts";
import { useAiSettingsStore } from "./settings-store";
import { resumeToPlainText } from "@/lib/resume/plain-text";
import type { Resume } from "@/lib/resume/types";

/** Guard so buttons can show a friendly message when AI is unconfigured. */
export function isAiConfigured(): boolean {
  const { settings } = useAiSettingsStore.getState();
  return Boolean(settings.baseUrl && settings.model);
}

export interface TailorResult {
  summary: string;
  suggestions: string[];
}

/** Rewrite the professional summary using only facts already in the resume. */
export async function improveSummary(resume: Resume): Promise<string> {
  const raw = await chat(
    [
      { role: "system", content: AI_SYSTEM_PROMPT },
      {
        role: "user",
        content: summaryFactsPayload({
          targetRole: resume.targetRole,
          currentSummary: resume.basics.summary,
          resumeText: resumeToPlainText(resume),
        }),
      },
    ],
    { json: true }
  );
  const parsed = parseJsonResponse<{ summary?: string }>(raw);
  if (!parsed.summary || typeof parsed.summary !== "string") {
    throw new AiError("The AI response did not contain a summary.", "parse");
  }
  return parsed.summary.trim();
}

/** Rewrite achievement bullets for one experience item. */
export async function improveBullets(input: {
  role: string;
  company: string;
  bullets: string[];
}): Promise<string[]> {
  const clean = input.bullets.map((b) => b.trim()).filter(Boolean);
  if (clean.length === 0) {
    throw new AiError("Add at least one bullet before using AI.", "missing-config");
  }
  const raw = await chat(
    [
      { role: "system", content: AI_SYSTEM_PROMPT },
      { role: "user", content: bulletsPayload(input) },
    ],
    { json: true }
  );
  const parsed = parseJsonResponse<{ bullets?: unknown }>(raw);
  if (
    !Array.isArray(parsed.bullets) ||
    parsed.bullets.length === 0 ||
    parsed.bullets.some((b) => typeof b !== "string")
  ) {
    throw new AiError("The AI response did not contain a bullet list.", "parse");
  }
  return parsed.bullets as string[];
}

/** Tailor summary + get honest suggestions against a pasted job description. */
export async function tailorToJob(resume: Resume): Promise<TailorResult> {
  if (!resume.jobDescription.trim()) {
    throw new AiError("Paste a job description first (ATS panel).", "missing-config");
  }
  const raw = await chat(
    [
      { role: "system", content: AI_SYSTEM_PROMPT },
      {
        role: "user",
        content: tailorPayload({
          resumeText: resumeToPlainText(resume),
          jobDescription: resume.jobDescription,
          currentSummary: resume.basics.summary,
        }),
      },
    ],
    { json: true }
  );
  const parsed = parseJsonResponse<{ summary?: string; suggestions?: unknown }>(raw);
  if (!parsed.summary || typeof parsed.summary !== "string") {
    throw new AiError("The AI response did not contain a summary.", "parse");
  }
  const suggestions = Array.isArray(parsed.suggestions)
    ? parsed.suggestions.filter((s): s is string => typeof s === "string")
    : [];
  return { summary: parsed.summary.trim(), suggestions };
}
