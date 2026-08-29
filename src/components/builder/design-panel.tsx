"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { TEMPLATES } from "@/components/templates/registry";
import type { Resume, TemplateId } from "@/lib/resume/types";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export function DesignPanel({
  resume,
  onChange,
}: {
  resume: Resume;
  onChange: (fn: (draft: Resume) => void) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Template</Label>
        <div className="grid grid-cols-1 gap-2">
          {TEMPLATES.map((t) => {
            const active = resume.settings.template === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() =>
                  onChange((d) => {
                    d.settings.template = t.id as TemplateId;
                  })
                }
                className={cn(
                  "flex items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/60",
                  active && "border-ring ring-2 ring-ring/40"
                )}
              >
                <span
                  className="mt-0.5 flex size-4 items-center justify-center rounded-full border"
                  style={{ borderColor: active ? "var(--primary)" : "var(--border)" }}
                >
                  {active && <Check className="size-3" />}
                </span>
                <span>
                  <span className="block text-sm font-medium">{t.name}</span>
                  <span className="block text-xs text-muted-foreground">{t.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="accent-color">Accent colour</Label>
        <div className="flex items-center gap-2">
          <input
            id="accent-color"
            type="color"
            value={resume.settings.accentColor}
            onChange={(e) => onChange((d) => (d.settings.accentColor = e.target.value))}
            className="h-9 w-12 cursor-pointer rounded-md border bg-card p-1"
          />
          <Input
            value={resume.settings.accentColor}
            onChange={(e) => {
              const v = e.target.value;
              onChange((d) => {
                if (/^#[0-9a-fA-F]{0,6}$/.test(v)) d.settings.accentColor = v;
              });
            }}
            className="w-32 font-mono text-sm"
          />
        </div>
        <p className="text-xs text-muted-foreground">Applies to the preview, PDF and DOCX exports.</p>
      </div>

      <div className="space-y-2">
        <Label>Font size ({Math.round(resume.settings.fontScale * 100)}%)</Label>
        <Slider
          min={0.85}
          max={1.15}
          step={0.05}
          value={[resume.settings.fontScale]}
          onValueChange={([v]) =>
            onChange((d) => {
              d.settings.fontScale = v;
            })
          }
        />
      </div>
    </div>
  );
}
