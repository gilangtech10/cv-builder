"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { improveSummary } from "@/lib/ai/actions";
import type { Resume } from "@/lib/resume/types";
import { Loader2, Sparkles } from "lucide-react";
import { useAiRun } from "@/hooks/use-ai-run";
import { Field } from "./editor-primitives";

export function BasicsForm({
  resume,
  onChange,
}: {
  resume: Resume;
  onChange: (fn: (draft: Resume) => void) => void;
}) {
  const { run, pendingKey } = useAiRun();
  const b = resume.basics;
  const set = (k: keyof Resume["basics"], v: string) =>
    onChange((d) => {
      d.basics[k] = v;
    });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Full name" className="col-span-2">
          <Input value={b.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Andi Pratama" />
        </Field>
        <Field label="Headline" className="col-span-2">
          <Input value={b.headline} onChange={(e) => set("headline", e.target.value)} placeholder="Senior Frontend Engineer" />
        </Field>
        <Field label="Email">
          <Input value={b.email} onChange={(e) => set("email", e.target.value)} placeholder="you@email.com" />
        </Field>
        <Field label="Phone">
          <Input value={b.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+62 812-…" />
        </Field>
        <Field label="Location">
          <Input value={b.location} onChange={(e) => set("location", e.target.value)} placeholder="Jakarta, Indonesia" />
        </Field>
        <Field label="Website / Portfolio">
          <Input value={b.website} onChange={(e) => set("website", e.target.value)} placeholder="yoursite.dev" />
        </Field>
        <Field label="LinkedIn">
          <Input value={b.linkedin} onChange={(e) => set("linkedin", e.target.value)} placeholder="linkedin.com/in/you" />
        </Field>
        <Field label="GitHub">
          <Input value={b.github} onChange={(e) => set("github", e.target.value)} placeholder="github.com/you" />
        </Field>
      </div>

      <Field label="Professional summary">
        <Textarea
          value={b.summary}
          onChange={(e) => set("summary", e.target.value)}
          rows={5}
          placeholder="2–4 sentences summarising your experience and strengths…"
        />
      </Field>
      <div className="flex items-center justify-between -mt-2">
        <p className="text-xs text-muted-foreground">
          AI rewrites this strictly from your own CV data — it never invents facts.
        </p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={pendingKey === "summary"}
          onClick={() =>
            run(
              "summary",
              async () => {
                const improved = await improveSummary(resume);
                onChange((d) => {
                  d.basics.summary = improved;
                });
              },
              "Summary improved with AI"
            )
          }
        >
          {pendingKey === "summary" ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          Improve with AI
        </Button>
      </div>

      <Label className="sr-only">Basics</Label>
    </div>
  );
}
