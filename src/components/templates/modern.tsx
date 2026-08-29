"use client";

import type { Resume } from "@/lib/resume/types";
import { A4Page, BulletList, ItemDateRange, SectionShell, visibleSections } from "./shared";

/** Modern template: accent-coloured header band, coloured section titles. */
export function ModernTemplate({ resume }: { resume: Resume }) {
  const b = resume.basics;
  const accent = resume.settings.accentColor;
  const contacts = [b.email, b.phone, b.location, b.website, b.linkedin, b.github].filter(Boolean);

  return (
    <A4Page fontScale={resume.settings.fontScale} accent={accent} className="font-sans">
      <header className="px-10 py-8 text-white" style={{ backgroundColor: accent }}>
        <h1 className="text-[2em] font-bold tracking-tight">{b.fullName || "Your Name"}</h1>
        {b.headline && <p className="text-[1em] mt-0.5 text-white/90">{b.headline}</p>}
        {contacts.length > 0 && (
          <p className="text-[0.8em] mt-2 text-white/80">{contacts.join("  ·  ")}</p>
        )}
      </header>

      <div className="px-10 py-6">
        {b.summary.trim() && (
          <SectionShell title="Summary" titleStyle={{ color: accent }} titleClassName="border-b-2 pb-1" className="mb-5">
            <p className="mt-2 text-[0.92em]">{b.summary}</p>
          </SectionShell>
        )}

        {visibleSections(resume).map((section) => (
          <SectionShell
            key={section.id}
            title={section.title}
            titleStyle={{ color: accent }}
            titleClassName="border-b-2 pb-1"
            className="mb-5"
          >
            <div className="mt-2 space-y-3">
              {section.kind === "experience" &&
                section.items.map((it) => (
                  <div key={it.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold text-[0.95em]">
                        {it.role}
                        {it.company && <span className="font-normal text-neutral-600"> · {it.company}</span>}
                      </span>
                      <ItemDateRange start={it.startDate} end={it.endDate} current={it.current} className="text-neutral-500" />
                    </div>
                    {it.location && <div className="text-[0.8em] text-neutral-500">{it.location}</div>}
                    <BulletList bullets={it.bullets} className="text-[0.92em]" />
                  </div>
                ))}

              {section.kind === "education" &&
                section.items.map((it) => (
                  <div key={it.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold text-[0.95em]">{it.degree}</span>
                      <ItemDateRange start={it.startDate} end={it.endDate} className="text-neutral-500" />
                    </div>
                    {it.school && <div className="text-[0.9em] text-neutral-600">{[it.school, it.location].filter(Boolean).join(", ")}</div>}
                    {it.detail && <div className="text-[0.85em] text-neutral-600">{it.detail}</div>}
                  </div>
                ))}

              {section.kind === "skills" && (
                <div className="space-y-1.5">
                  {section.items.map((g) => (
                    <div key={g.id} className="text-[0.92em]">
                      <span className="font-semibold">{g.name}: </span>
                      <span className="text-neutral-700">{g.skills.join(", ")}</span>
                    </div>
                  ))}
                </div>
              )}

              {section.kind === "projects" &&
                section.items.map((it) => (
                  <div key={it.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold text-[0.95em]">{it.name}</span>
                      <ItemDateRange start={it.date} end="" className="text-neutral-500" />
                    </div>
                    {it.link && <div className="text-[0.8em]" style={{ color: accent }}>{it.link}</div>}
                    {it.description && <p className="text-[0.92em]">{it.description}</p>}
                    <BulletList bullets={it.highlights} className="text-[0.92em]" />
                  </div>
                ))}

              {section.kind === "certifications" &&
                section.items.map((c) => (
                  <p key={c.id} className="text-[0.92em]">
                    <span className="font-semibold">{c.name}</span>
                    {c.issuer && <span className="text-neutral-600"> — {c.issuer}</span>}
                    {c.date && <span className="text-neutral-500"> ({c.date})</span>}
                  </p>
                ))}

              {section.kind === "languages" && (
                <p className="text-[0.92em] text-neutral-700">
                  {section.items.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join("  ·  ")}
                </p>
              )}

              {section.kind === "custom" &&
                section.items.map((it) => (
                  <div key={it.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold text-[0.95em]">
                        {it.title}
                        {it.subtitle && <span className="font-normal text-neutral-600"> · {it.subtitle}</span>}
                      </span>
                      <ItemDateRange start={it.date} end="" className="text-neutral-500" />
                    </div>
                    {it.description && <p className="text-[0.92em]">{it.description}</p>}
                  </div>
                ))}
            </div>
          </SectionShell>
        ))}
      </div>
    </A4Page>
  );
}
