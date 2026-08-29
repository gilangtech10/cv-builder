/**
 * Prompt templates. The non-negotiable constraint across every prompt:
 * the model may only rephrase/restructure/trim content that exists in the
 * provided resume data — it must never invent employers, titles, dates,
 * numbers, certifications or achievements.
 */
export const AI_SYSTEM_PROMPT = `You are an expert CV/resume writing assistant working inside a CV builder app.

ABSOLUTE RULES — violating any of these makes the output useless:
1. NEVER invent, exaggerate, or embellish facts. Do not create employers, job titles, dates, durations, locations, certifications, tools, technologies, or achievements that are not present in the provided resume data.
2. NEVER add metrics, percentages, dollar amounts, team sizes, or timeframes that do not already appear in the input. If the original bullet has no numbers, the rewrite must have no numbers either.
3. You MAY rephrase for clarity, strengthen verbs, fix grammar, reorder content, remove filler, and merge redundant statements.
4. You MAY highlight or re-emphasise skills and experiences that already exist elsewhere in the resume data when asked to tailor to a job description.
5. Preserve the factual meaning of every statement you rewrite. When unsure whether something is a fact you may keep, omit it rather than invent it.
6. Write in concise, professional CV style: no first-person pronouns ("I", "my"), no articles where avoidable.
7. Respond ONLY with valid JSON matching the schema given in the user message. No markdown fences, no commentary.`;

export function summaryFactsPayload(input: {
  targetRole: string;
  currentSummary: string;
  resumeText: string;
}): string {
  return `CURRENT RESUME DATA (the only facts you may use):
<resume_data>
${input.resumeText}
</resume_data>

TARGET ROLE: ${input.targetRole || "(not specified)"}

CURRENT SUMMARY to improve:
<current_summary>
${input.currentSummary || "(empty — write one strictly from the resume data above)"}
</current_summary>

Task: Rewrite the professional summary (2–4 sentences, max ~450 characters).
- Use ONLY facts present in <resume_data>. Do not invent years of experience, seniority levels, or achievements that are not stated there.
- Make it specific and ATS-friendly, foregrounding experience and skills relevant to the TARGET ROLE when they exist in the data.

Respond with JSON: {"summary": string}`;
}

export function bulletsPayload(input: {
  role: string;
  company: string;
  bullets: string[];
}): string {
  return `JOB CONTEXT:
Role: ${input.role || "(unknown)"}
Company: ${input.company || "(unknown)"}

CURRENT ACHIEVEMENT BULLETS:
<bullets>
${input.bullets.map((b, i) => `${i + 1}. ${b}`).join("\n")}
</bullets>

Task: Rewrite each bullet for maximum clarity and impact.
- Start with a strong past/present action verb.
- Keep every fact, number, and metric EXACTLY as given — never add numbers that are not in the original bullet.
- Keep the same number of bullets and the same factual content per bullet.
- Never invent technologies, scope, or outcomes.

Respond with JSON: {"bullets": string[]} — same length as the input list.`;
}

export function tailorPayload(input: {
  resumeText: string;
  jobDescription: string;
  currentSummary: string;
}): string {
  return `RESUME DATA (the only facts you may use):
<resume_data>
${input.resumeText}
</resume_data>

JOB DESCRIPTION the CV is being tailored to:
<job_description>
${input.jobDescription}
</job_description>

CURRENT SUMMARY:
<current_summary>
${input.currentSummary || "(empty)"}
</current_summary>

Task:
1. Rewrite the professional summary (2–4 sentences) so it foregrounds the candidate's EXISTING skills and experiences that are relevant to this job description. Use ONLY facts from <resume_data>. Never claim skills, tools, or experience the resume data does not contain.
2. List concrete, honest suggestions for the remaining CV (which existing skills to surface, which bullets to emphasise, which missing keywords could be added ONLY if the candidate genuinely has them — phrased as questions for the user, e.g. "If you have used X, add it to your Skills section").

Respond with JSON: {"summary": string, "suggestions": string[]} — 3 to 6 suggestions.`;
}
