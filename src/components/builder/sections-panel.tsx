"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { addSection, moveSection, removeSection, renameSection, toggleSectionVisible } from "@/lib/resume/store";
import type { Resume, SectionKind } from "@/lib/resume/types";
import { SECTION_KIND_LABELS } from "@/lib/resume/types";
import { Plus } from "lucide-react";
import { RowControls } from "./editor-primitives";

const ALL_KINDS: SectionKind[] = [
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "languages",
];

/**
 * Reorder, show/hide, rename, add and remove CV sections. The section array
 * order in the JSON is the render order on the CV.
 */
export function SectionsPanel({
  resume,
  onChange,
}: {
  resume: Resume;
  onChange: (fn: (draft: Resume) => void) => void;
}) {
  const [newKind, setNewKind] = useState<SectionKind>("projects");

  const missingKinds = ALL_KINDS.filter(
    (k) => !resume.sections.some((s) => s.kind === k)
  );
  const addableKinds: SectionKind[] = [...missingKinds, "custom"];

  const currentKindAllowed = addableKinds.includes(newKind)
    ? newKind
    : (addableKinds[0] ?? "custom");

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {resume.sections.map((section, idx) => (
          <div key={section.id} className="flex items-center gap-2 rounded-lg border bg-card p-2">
            <Switch
              checked={section.visible}
              onCheckedChange={() => onChange((d) => toggleSectionVisible(d, section.id))}
              aria-label="Toggle section visibility"
            />
            <Input
              value={section.title}
              onChange={(e) => onChange((d) => renameSection(d, section.id, e.target.value))}
              className="h-8 flex-1"
              aria-label="Section title"
            />
            <span className="w-20 text-right text-xs text-muted-foreground">
              {SECTION_KIND_LABELS[section.kind]}
            </span>
            <RowControls
              onUp={() => onChange((d) => moveSection(d, section.id, -1))}
              onDown={() => onChange((d) => moveSection(d, section.id, 1))}
              onRemove={() => onChange((d) => removeSection(d, section.id))}
              upDisabled={idx === 0}
              downDisabled={idx === resume.sections.length - 1}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-dashed p-3">
        <Select value={currentKindAllowed} onValueChange={(v) => setNewKind(v as SectionKind)}>
          <SelectTrigger className="w-48" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {addableKinds.map((k) => (
              <SelectItem key={k} value={k}>
                {SECTION_KIND_LABELS[k]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          size="sm"
          onClick={() =>
            onChange((d) =>
              addSection(
                d,
                currentKindAllowed,
                currentKindAllowed === "custom" ? "Custom Section" : undefined
              )
            )
          }
        >
          <Plus /> Add section
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Sections render on the CV top-to-bottom in this order. Toggle the switch
        to hide a section without deleting its data.
      </p>
    </div>
  );
}
