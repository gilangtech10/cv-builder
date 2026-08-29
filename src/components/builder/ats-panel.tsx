"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { analyzeAts, scoreLabel, type AtsResult } from "@/lib/ats/score";
import { tailorToJob } from "@/lib/ai/actions";
import { useAiRun } from "@/hooks/use-ai-run";
import type { Resume } from "@/lib/resume/types";
import { cn } from "@/lib/utils";
import { Check, Loader2, ScanSearch, Sparkles, X } from "lucide-react";

function ScoreRing({ score }: { score: number }) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);
  const tone = score >= 75 ? "#16a34a" : score >= 50 ? "#d97706" : "#dc2626";
  return (
    <div className="relative size-24 shrink-0">
      <svg viewBox="0 0 80 80" className="size-24 -rotate-90">
        <circle cx="40" cy="40" r={radius} fill="none" stroke="var(--muted)" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold leading-none">{score}</span>
        <span className="text-[10px] text-muted-foreground">/ 100</span>
      </div>
    </div>
  );
}

function KeywordChips({
  result,
  missingOnly,
}: {
  result: AtsResult;
  missingOnly?: boolean;
}) {
  const matched = missingOnly ? [] : result.matched;
  const missing = result.missing;
  if (matched.length === 0 && missing.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {matched.map((kw) => (
        <Badge key={kw.term} variant="secondary" className="gap-1 font-normal">
          <Check className="size-3 text-green-600" />
          {kw.term}
        </Badge>
      ))}
      {missing.map((kw) => (
        <Badge key={kw.term} variant="outline" className="gap-1 border-destructive/40 font-normal text-destructive">
          <X className="size-3" />
          {kw.term}
        </Badge>
      ))}
    </div>
  );
}

/**
 * Job-description matching: live ATS score + keyword gaps + honest AI tailoring.
 */
export function AtsPanel({
  resume,
  onChange,
}: {
  resume: Resume;
  onChange: (fn: (draft: Resume) => void) => void;
}) {
  const { run, pendingKey } = useAiRun();
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const result = useMemo(
    () => analyzeAts(resume, resume.jobDescription),
    [resume]
  );
  const hasJd = resume.jobDescription.trim().length > 60;
  const label = scoreLabel(result.score);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="jd">Paste job description</Label>
        <Textarea
          id="jd"
          rows={8}
          value={resume.jobDescription}
          onChange={(e) => onChange((d) => (d.jobDescription = e.target.value))}
          placeholder="Paste the full job posting here — the ATS analysis and AI tailoring use it as the reference…"
        />
        <p className="text-xs text-muted-foreground">
          The job description is stored with this CV version only.
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-lg border bg-card p-4">
        <ScoreRing score={result.score} />
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-sm font-semibold",
                label.tone === "good" && "text-green-600",
                label.tone === "ok" && "text-amber-600",
                label.tone === "bad" && "text-destructive"
              )}
            >
              {label.label}
            </span>
            {!hasJd && <Badge variant="outline">no job description</Badge>}
          </div>
          <p className="text-xs text-muted-foreground">
            Keyword match {result.keywordScore}% · format checks{" "}
            {result.checks.filter((c) => c.ok).length}/{result.checks.length}
          </p>
        </div>
      </div>

      {hasJd && (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Keywords from the job description</h3>
            <p className="text-xs text-muted-foreground">
              Green = already in your CV. Red = missing — add them only if you genuinely have them.
            </p>
            <KeywordChips result={result} />
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium">AI: tailor this CV to the job</h3>
            <p className="text-xs text-muted-foreground">
              Rewrites your summary around skills already present in your CV and lists honest
              suggestions. The AI is instructed never to invent facts, metrics or tools.
            </p>
            <Button
              variant="secondary"
              disabled={pendingKey === "tailor" || !hasJd}
              onClick={() =>
                run(
                  "tailor",
                  async () => {
                    const res = await tailorToJob(resume);
                    onChange((d) => {
                      d.basics.summary = res.summary;
                    });
                    setSuggestions(res.suggestions);
                  },
                  "Summary tailored — see suggestions below"
                )
              }
            >
              {pendingKey === "tailor" ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              Tailor CV to job description
            </Button>
          </div>

          {suggestions.length > 0 && (
            <div className="space-y-1.5 rounded-lg border bg-card p-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">Tailoring suggestions</h4>
                <Button variant="ghost" size="icon-sm" onClick={() => setSuggestions([])} aria-label="Clear suggestions">
                  <X />
                </Button>
              </div>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <h3 className="text-sm font-medium">ATS format checks</h3>
        <ul className="space-y-1.5">
          {result.checks.map((c) => (
            <li key={c.label} className="flex items-start gap-2 text-sm">
              {c.ok ? (
                <Check className="mt-0.5 size-4 shrink-0 text-green-600" />
              ) : (
                <X className="mt-0.5 size-4 shrink-0 text-destructive" />
              )}
              <span>
                {c.label}
                {!c.ok && c.hint && (
                  <span className="block text-xs text-muted-foreground">{c.hint}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <ScanSearch className="size-3.5" />
        Score updates live as you edit the CV or the job description.
      </div>
    </div>
  );
}
