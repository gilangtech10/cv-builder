"use client";

import type { Resume } from "@/lib/resume/types";
import {
  A4Page,
  BulletList,
  ItemDateRange,
  SectionShell,
  visibleSections,
} from "./shared";

/** Traditional serif CV: centred header, black text, ruled section titles. */
export function ClassicTemplate({ resume }: { resume: Resume }) {
  const b = resume.basics;
  const contacts = [b.email, b.phone, b.location, b.website, b.linkedin, b.github]
    .filter(Boolean)
    .join("  ·  ");

  return (
    <A4Page fontScale={resume.settings.fontScale} accent={resume.settings.accentColor} className="font-serif px-12 py-11">
      <header className="text-center border-b-2 border-neutral-900 pb-4">
        <h1 className="text-[2em] font-bold tracking-wide">{b.fullName || "Your Name"}</h1>
        {b.headline && <p className="text-[1em] mt-1">{b.headline}</p>}
        {contacts && <p className="text-[0.8em] mt-2 text-neutral-700">{contacts}</p>}
      </header>

      {b.summary.trim() && (
        <SectionShell title="Summary" className="mt-6" titleClassName="border-b border-neutral-400 pb-1">
          <p className="mt-2 text-[0.92em]">{b.summary}</p>
        </SectionShell>
      )}

      {visibleSections(resume).map((section) => (
        <SectionShell key={section.id} title={section.title} className="mt-6" titleClassName="border-b border-neutral-400 pb-1">
          <div className="mt-2 space-y-3">
            {section.kind === "experience" &&
              section.items.map((it) => (
                <div key={it.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-bold text-[0.95em]">
                      {it.role}
                      {it.company && <span className="font-normal"> — {it.company}</span>}
                    </span>
                    <ItemDateRange start={it.startDate} end={it.endDate} current={it.current} />
                  </div>
                  {it.location && <div className="text-[0.8em] italic text-neutral-600">{it.location}</div>}
                  <BulletList bullets={it.bullets} className="text-[0.92em]" />
                </div>
              ))}

            {section.kind === "education" &&
              section.items.map((it) => (
                <div key={it.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-bold text-[0.95em]">{it.degree}</span>
                    <ItemDateRange start={it.startDate} end={it.endDate} />
                  </div>
                  {it.school && <div className="text-[0.9em]">{[it.school, it.location].filter(Boolean).join(", ")}</div>}
                  {it.detail && <div className="text-[0.85em] text-neutral-700">{it.detail}</div>}
                </div>
              ))}

            {section.kind === "skills" &&
              section.items.map((g) => (
                <p key={g.id} className="text-[0.92em]">
                  <span className="font-bold">{g.name}: </span>
                  {g.skills.join(", ")}
                </p>
              ))}

            {section.kind === "projects" &&
              section.items.map((it) => (
                <div key={it.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-bold text-[0.95em]">{it.name}</span>
                    <ItemDateRange start={it.date} end="" />
                  </div>
                  {it.link && <div className="text-[0.8em] underline text-neutral-600">{it.link}</div>}
                  {it.description && <p className="text-[0.92em]">{it.description}</p>}
                  <BulletList bullets={it.highlights} className="text-[0.92em]" />
                </div>
              ))}

            {section.kind === "certifications" &&
              section.items.map((c) => (
                <p key={c.id} className="text-[0.92em]">
                  <span className="font-bold">{c.name}</span>
                  {c.issuer && ` — ${c.issuer}`}
                  {c.date && <span className="text-neutral-600"> ({c.date})</span>}
                </p>
              ))}

            {section.kind === "languages" && (
              <p className="text-[0.92em]">
                {section.items.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join("  ·  ")}
              </p>
            )}

            {section.kind === "custom" &&
              section.items.map((it) => (
                <div key={it.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-bold text-[0.95em]">
                      {it.title}
                      {it.subtitle && <span className="font-normal"> — {it.subtitle}</span>}
                    </span>
                    <ItemDateRange start={it.date} end="" />
                  </div>
                  {it.description && <p className="text-[0.92em]">{it.description}</p>}
                </div>
              ))}
          </div>
        </SectionShell>
      ))}
    </A4Page>
  );
}
