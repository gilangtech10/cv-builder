"use client";

import type { Resume } from "@/lib/resume/types";
import { A4Page, BulletList, ItemDateRange, SectionShell, visibleSections } from "./shared";

/** Minimal template: airy spacing, light typography, subtle grey labels. */
export function MinimalTemplate({ resume }: { resume: Resume }) {
  const b = resume.basics;
  const contacts = [b.email, b.phone, b.location, b.website, b.linkedin, b.github].filter(Boolean);

  return (
    <A4Page fontScale={resume.settings.fontScale} accent={resume.settings.accentColor} className="font-sans px-14 py-14">
      <header>
        <h1 className="text-[2.2em] font-light tracking-tight">{b.fullName || "Your Name"}</h1>
        {b.headline && <p className="text-[1em] mt-1 text-neutral-500">{b.headline}</p>}
        {contacts.length > 0 && (
          <p className="text-[0.8em] mt-3 text-neutral-500">{contacts.join("   ")}</p>
        )}
      </header>

      <div className="mt-10 space-y-8">
        {b.summary.trim() && (
          <SectionShell title="Summary" titleClassName="text-[0.75em] text-neutral-400 font-medium tracking-[0.2em]">
            <p className="mt-1.5 text-[0.95em] leading-relaxed">{b.summary}</p>
          </SectionShell>
        )}

        {visibleSections(resume).map((section) => (
          <SectionShell key={section.id} title={section.title} titleClassName="text-[0.75em] text-neutral-400 font-medium tracking-[0.2em]">
            <div className="mt-2 space-y-4">
              {section.kind === "experience" &&
                section.items.map((it) => (
                  <div key={it.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[0.95em]">
                        {it.role}
                        {it.company && <span className="text-neutral-500"> — {it.company}</span>}
                      </span>
                      <ItemDateRange start={it.startDate} end={it.endDate} current={it.current} className="text-neutral-400" />
                    </div>
                    <BulletList bullets={it.bullets} className="text-[0.9em] text-neutral-700 mt-0.5" />
                  </div>
                ))}

              {section.kind === "education" &&
                section.items.map((it) => (
                  <div key={it.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[0.95em]">{it.degree}</span>
                      <ItemDateRange start={it.startDate} end={it.endDate} className="text-neutral-400" />
                    </div>
                    {it.school && <div className="text-[0.88em] text-neutral-500">{[it.school, it.location].filter(Boolean).join(", ")}</div>}
                    {it.detail && <div className="text-[0.82em] text-neutral-400">{it.detail}</div>}
                  </div>
                ))}

              {section.kind === "skills" && (
                <div className="space-y-1">
                  {section.items.map((g) => (
                    <div key={g.id} className="text-[0.9em]">
                      <span className="text-neutral-400">{g.name} — </span>
                      <span>{g.skills.join(" · ")}</span>
                    </div>
                  ))}
                </div>
              )}

              {section.kind === "projects" &&
                section.items.map((it) => (
                  <div key={it.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[0.95em]">{it.name}</span>
                      <ItemDateRange start={it.date} end="" className="text-neutral-400" />
                    </div>
                    {it.link && <div className="text-[0.8em] text-neutral-400">{it.link}</div>}
                    {it.description && <p className="text-[0.9em] text-neutral-700">{it.description}</p>}
                    <BulletList bullets={it.highlights} className="text-[0.9em] text-neutral-700" />
                  </div>
                ))}

              {section.kind === "certifications" &&
                section.items.map((c) => (
                  <div key={c.id} className="flex items-baseline justify-between gap-3">
                    <span className="text-[0.92em]">
                      {c.name}
                      {c.issuer && <span className="text-neutral-500"> — {c.issuer}</span>}
                    </span>
                    {c.date && <ItemDateRange start={c.date} end="" className="text-neutral-400" />}
                  </div>
                ))}

              {section.kind === "languages" && (
                <p className="text-[0.9em]">
                  {section.items.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join("   ·   ")}
                </p>
              )}

              {section.kind === "custom" &&
                section.items.map((it) => (
                  <div key={it.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[0.95em]">
                        {it.title}
                        {it.subtitle && <span className="text-neutral-500"> — {it.subtitle}</span>}
                      </span>
                      <ItemDateRange start={it.date} end="" className="text-neutral-400" />
                    </div>
                    {it.description && <p className="text-[0.9em] text-neutral-700">{it.description}</p>}
                  </div>
                ))}
            </div>
          </SectionShell>
        ))}
      </div>
    </A4Page>
  );
}
