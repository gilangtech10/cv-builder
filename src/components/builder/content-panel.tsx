"use client";

import type { Resume } from "@/lib/resume/types";
import { BasicsForm } from "./basics-form";
import { SectionCard, SectionEditor } from "./section-editors";

/**
 * Everything editable in a resume: basics + one card per section, in the
 * section order. Reused by the CV builder and the Master Career Profile.
 */
export function ContentPanel({
  resume,
  onChange,
}: {
  resume: Resume;
  onChange: (fn: (draft: Resume) => void) => void;
}) {
  return (
    <div className="space-y-4">
      <SectionCard title="Personal details & summary">
        <BasicsForm resume={resume} onChange={onChange} />
      </SectionCard>
      {resume.sections.map((section) => (
        <SectionCard key={section.id} title={section.title}>
          <SectionEditor section={section} onChange={onChange} />
        </SectionCard>
      ))}
    </div>
  );
}
