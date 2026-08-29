"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { improveBullets } from "@/lib/ai/actions";
import { useAiRun } from "@/hooks/use-ai-run";
import { uid } from "@/lib/resume/defaults";
import type {
  CertificationItem,
  CustomItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ProjectItem,
  Resume,
  Section,
  SkillGroup,
} from "@/lib/resume/types";
import { Loader2, Plus, Sparkles } from "lucide-react";
import { Field, RowControls } from "./editor-primitives";

type ChangeFn = (fn: (draft: Resume) => void) => void;

/* ------------------------------------------------------------------ */
/* Generic item operations. Each editor component is already bound to  */
/* one section kind, so ops are typed per call site via <Item>.        */
/* ------------------------------------------------------------------ */
interface ItemOps<Item> {
  setItems: (fn: (items: Item[]) => void) => void;
  withItem: (itemId: string, fn: (item: Item) => void) => void;
  addItem: (item: Item) => void;
  removeItem: (itemId: string) => void;
  moveItem: (itemId: string, dir: -1 | 1) => void;
}

function itemOps<Item extends { id: string }>(
  onChange: ChangeFn,
  sectionId: string
): ItemOps<Item> {
  const find = (draft: Resume): Item[] | null => {
    const s = draft.sections.find((x) => x.id === sectionId);
    // The caller has already narrowed the section to its kind.
    return s ? (s.items as unknown as Item[]) : null;
  };
  return {
    setItems: (fn) =>
      onChange((d) => {
        const items = find(d);
        if (items) fn(items);
      }),
    withItem: (itemId, fn) =>
      onChange((d) => {
        const items = find(d);
        const it = items?.find((i) => i.id === itemId);
        if (it) fn(it);
      }),
    addItem: (item) =>
      onChange((d) => {
        const items = find(d);
        if (items) items.push(item);
      }),
    removeItem: (itemId) =>
      onChange((d) => {
        const items = find(d);
        if (items) {
          const idx = items.findIndex((i) => i.id === itemId);
          if (idx !== -1) items.splice(idx, 1);
        }
      }),
    moveItem: (itemId, dir) =>
      onChange((d) => {
        const items = find(d);
        if (!items) return;
        const idx = items.findIndex((i) => i.id === itemId);
        const next = idx + dir;
        if (idx === -1 || next < 0 || next >= items.length) return;
        [items[idx], items[next]] = [items[next], items[idx]];
      }),
  };
}

/* ------------------------------------------------------------------ */
/* Bullets sub-editor (shared by experience + projects).               */
/* ------------------------------------------------------------------ */
function BulletsEditor({
  bullets,
  onChange,
  placeholder,
}: {
  bullets: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const patch = (i: number, v: string) => {
    const next = [...bullets];
    next[i] = v;
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {bullets.map((b, i) => (
        <div key={i} className="flex items-start gap-1">
          <Textarea
            value={b}
            rows={2}
            placeholder={placeholder ?? "Achievement bullet — what you did and the result…"}
            onChange={(e) => patch(i, e.target.value)}
            className="min-h-0"
          />
          <RowControls
            onUp={() => {
              if (i === 0) return;
              const next = [...bullets];
              [next[i - 1], next[i]] = [next[i], next[i - 1]];
              onChange(next);
            }}
            onDown={() => {
              if (i >= bullets.length - 1) return;
              const next = [...bullets];
              [next[i + 1], next[i]] = [next[i], next[i + 1]];
              onChange(next);
            }}
            onRemove={() => onChange(bullets.filter((_, j) => j !== i))}
          />
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...bullets, ""])}>
        <Plus /> Add bullet
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Experience                                                          */
/* ------------------------------------------------------------------ */
type ExperienceSection = Extract<Section, { kind: "experience" }>;

function ExperienceEditor({
  section,
  onChange,
}: {
  section: ExperienceSection;
  onChange: ChangeFn;
}) {
  const ops = itemOps<ExperienceItem>(onChange, section.id);
  const { run, pendingKey } = useAiRun();

  return (
    <div className="space-y-3">
      {section.items.length === 0 && (
        <p className="text-sm text-muted-foreground">No roles yet.</p>
      )}
      <Accordion type="multiple" className="space-y-2">
        {section.items.map((item, idx) => (
          <AccordionItem
            key={item.id}
            value={item.id}
            className="rounded-lg border bg-card px-3 has-data-[state=open]:border-ring/50"
          >
            <div className="flex items-center gap-2">
              <AccordionTrigger className="flex-1 py-3 hover:no-underline">
                <span className="truncate text-left text-sm font-medium">
                  {item.role || "Untitled role"}
                  {item.company && <span className="text-muted-foreground"> · {item.company}</span>}
                </span>
              </AccordionTrigger>
              <RowControls
                onUp={() => ops.moveItem(item.id, -1)}
                onDown={() => ops.moveItem(item.id, 1)}
                onRemove={() => ops.removeItem(item.id)}
                upDisabled={idx === 0}
                downDisabled={idx === section.items.length - 1}
              />
            </div>
            <AccordionContent className="space-y-3 pb-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Job title">
                  <Input value={item.role} onChange={(e) => ops.withItem(item.id, (it) => (it.role = e.target.value))} placeholder="Frontend Engineer" />
                </Field>
                <Field label="Company">
                  <Input value={item.company} onChange={(e) => ops.withItem(item.id, (it) => (it.company = e.target.value))} placeholder="Acme Inc." />
                </Field>
                <Field label="Location">
                  <Input value={item.location} onChange={(e) => ops.withItem(item.id, (it) => (it.location = e.target.value))} placeholder="Jakarta" />
                </Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Start">
                    <Input value={item.startDate} onChange={(e) => ops.withItem(item.id, (it) => (it.startDate = e.target.value))} placeholder="Mar 2022" />
                  </Field>
                  <Field label="End">
                    <Input
                      value={item.current ? "" : item.endDate}
                      disabled={item.current}
                      onChange={(e) => ops.withItem(item.id, (it) => (it.endDate = e.target.value))}
                      placeholder="Feb 2024"
                    />
                  </Field>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Switch
                  checked={item.current}
                  onCheckedChange={(v) => ops.withItem(item.id, (it) => (it.current = v))}
                />
                I currently work here
              </label>

              <Field label="Achievement bullets">
                <BulletsEditor
                  bullets={item.bullets}
                  onChange={(next) => ops.withItem(item.id, (it) => (it.bullets = next))}
                />
              </Field>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">
                  AI polishes wording only — existing facts and numbers are preserved.
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={pendingKey === item.id}
                  onClick={() =>
                    run(
                      item.id,
                      async () => {
                        const improved = await improveBullets({
                          role: item.role,
                          company: item.company,
                          bullets: item.bullets,
                        });
                        ops.withItem(item.id, (it) => (it.bullets = improved));
                      },
                      "Bullets improved with AI"
                    )
                  }
                >
                  {pendingKey === item.id ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                  Improve with AI
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          ops.addItem({
            id: uid(),
            role: "",
            company: "",
            location: "",
            startDate: "",
            endDate: "",
            current: false,
            bullets: [""],
          })
        }
      >
        <Plus /> Add role
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Education                                                           */
/* ------------------------------------------------------------------ */
type EducationSection = Extract<Section, { kind: "education" }>;

function EducationEditor({
  section,
  onChange,
}: {
  section: EducationSection;
  onChange: ChangeFn;
}) {
  const ops = itemOps<EducationItem>(onChange, section.id);
  return (
    <div className="space-y-3">
      {section.items.length === 0 && <p className="text-sm text-muted-foreground">No education entries yet.</p>}
      {section.items.map((item, idx) => (
        <div key={item.id} className="rounded-lg border bg-card p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium truncate">{item.degree || "Untitled degree"}</span>
            <RowControls
              onUp={() => ops.moveItem(item.id, -1)}
              onDown={() => ops.moveItem(item.id, 1)}
              onRemove={() => ops.removeItem(item.id)}
              upDisabled={idx === 0}
              downDisabled={idx === section.items.length - 1}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Degree" className="col-span-2">
              <Input value={item.degree} onChange={(e) => ops.withItem(item.id, (it) => (it.degree = e.target.value))} placeholder="B.Sc. in Computer Science" />
            </Field>
            <Field label="School">
              <Input value={item.school} onChange={(e) => ops.withItem(item.id, (it) => (it.school = e.target.value))} />
            </Field>
            <Field label="Location">
              <Input value={item.location} onChange={(e) => ops.withItem(item.id, (it) => (it.location = e.target.value))} />
            </Field>
            <Field label="Start">
              <Input value={item.startDate} onChange={(e) => ops.withItem(item.id, (it) => (it.startDate = e.target.value))} placeholder="2015" />
            </Field>
            <Field label="End">
              <Input value={item.endDate} onChange={(e) => ops.withItem(item.id, (it) => (it.endDate = e.target.value))} placeholder="2019" />
            </Field>
            <Field label="Details (GPA, honours…)" className="col-span-2">
              <Input value={item.detail} onChange={(e) => ops.withItem(item.id, (it) => (it.detail = e.target.value))} />
            </Field>
          </div>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          ops.addItem({ id: uid(), degree: "", school: "", location: "", startDate: "", endDate: "", detail: "" })
        }
      >
        <Plus /> Add education
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Skills                                                              */
/* ------------------------------------------------------------------ */
type SkillsSection = Extract<Section, { kind: "skills" }>;

function SkillsEditor({ section, onChange }: { section: SkillsSection; onChange: ChangeFn }) {
  const ops = itemOps<SkillGroup>(onChange, section.id);
  return (
    <div className="space-y-3">
      {section.items.length === 0 && <p className="text-sm text-muted-foreground">No skill groups yet.</p>}
      {section.items.map((group, idx) => (
        <div key={group.id} className="rounded-lg border bg-card p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium truncate">{group.name || "Untitled group"}</span>
            <RowControls
              onUp={() => ops.moveItem(group.id, -1)}
              onDown={() => ops.moveItem(group.id, 1)}
              onRemove={() => ops.removeItem(group.id)}
              upDisabled={idx === 0}
              downDisabled={idx === section.items.length - 1}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Group name">
              <Input value={group.name} onChange={(e) => ops.withItem(group.id, (g) => (g.name = e.target.value))} placeholder="Languages" />
            </Field>
            <Field label="Skills (comma separated)" className="col-span-2">
              <Textarea
                rows={2}
                value={group.skills.join(", ")}
                onChange={(e) =>
                  ops.withItem(group.id, (g) => {
                    g.skills = e.target.value.split(",").map((s) => s.trim()).filter(Boolean);
                  })
                }
                placeholder="TypeScript, React, Node.js"
              />
            </Field>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => ops.addItem({ id: uid(), name: "", skills: [] })}>
        <Plus /> Add skill group
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */
type ProjectsSection = Extract<Section, { kind: "projects" }>;

function ProjectsEditor({ section, onChange }: { section: ProjectsSection; onChange: ChangeFn }) {
  const ops = itemOps<ProjectItem>(onChange, section.id);
  return (
    <div className="space-y-3">
      {section.items.length === 0 && <p className="text-sm text-muted-foreground">No projects yet.</p>}
      <Accordion type="multiple" className="space-y-2">
        {section.items.map((item, idx) => (
          <AccordionItem key={item.id} value={item.id} className="rounded-lg border bg-card px-3">
            <div className="flex items-center gap-2">
              <AccordionTrigger className="flex-1 py-3 hover:no-underline">
                <span className="truncate text-left text-sm font-medium">{item.name || "Untitled project"}</span>
              </AccordionTrigger>
              <RowControls
                onUp={() => ops.moveItem(item.id, -1)}
                onDown={() => ops.moveItem(item.id, 1)}
                onRemove={() => ops.removeItem(item.id)}
                upDisabled={idx === 0}
                downDisabled={idx === section.items.length - 1}
              />
            </div>
            <AccordionContent className="space-y-3 pb-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Project name">
                  <Input value={item.name} onChange={(e) => ops.withItem(item.id, (it) => (it.name = e.target.value))} />
                </Field>
                <Field label="Date">
                  <Input value={item.date} onChange={(e) => ops.withItem(item.id, (it) => (it.date = e.target.value))} placeholder="2023" />
                </Field>
                <Field label="Link" className="col-span-2">
                  <Input value={item.link} onChange={(e) => ops.withItem(item.id, (it) => (it.link = e.target.value))} placeholder="github.com/you/project" />
                </Field>
                <Field label="Description" className="col-span-2">
                  <Textarea rows={2} value={item.description} onChange={(e) => ops.withItem(item.id, (it) => (it.description = e.target.value))} />
                </Field>
              </div>
              <Field label="Highlights">
                <BulletsEditor bullets={item.highlights} onChange={(next) => ops.withItem(item.id, (it) => (it.highlights = next))} />
              </Field>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => ops.addItem({ id: uid(), name: "", link: "", date: "", description: "", highlights: [] })}
      >
        <Plus /> Add project
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Certifications / Languages / Custom                                 */
/* ------------------------------------------------------------------ */
type CertificationsSection = Extract<Section, { kind: "certifications" }>;

function CertificationsEditor({ section, onChange }: { section: CertificationsSection; onChange: ChangeFn }) {
  const ops = itemOps<CertificationItem>(onChange, section.id);
  return (
    <div className="space-y-3">
      {section.items.length === 0 && <p className="text-sm text-muted-foreground">No certifications yet.</p>}
      {section.items.map((item, idx) => (
        <div key={item.id} className="rounded-lg border bg-card p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium truncate">{item.name || "Untitled certificate"}</span>
            <RowControls
              onUp={() => ops.moveItem(item.id, -1)}
              onDown={() => ops.moveItem(item.id, 1)}
              onRemove={() => ops.removeItem(item.id)}
              upDisabled={idx === 0}
              downDisabled={idx === section.items.length - 1}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name" className="col-span-2">
              <Input value={item.name} onChange={(e) => ops.withItem(item.id, (it) => (it.name = e.target.value))} />
            </Field>
            <Field label="Issuer">
              <Input value={item.issuer} onChange={(e) => ops.withItem(item.id, (it) => (it.issuer = e.target.value))} />
            </Field>
            <Field label="Date">
              <Input value={item.date} onChange={(e) => ops.withItem(item.id, (it) => (it.date = e.target.value))} placeholder="2023" />
            </Field>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => ops.addItem({ id: uid(), name: "", issuer: "", date: "" })}>
        <Plus /> Add certification
      </Button>
    </div>
  );
}

type LanguagesSection = Extract<Section, { kind: "languages" }>;

function LanguagesEditor({ section, onChange }: { section: LanguagesSection; onChange: ChangeFn }) {
  const ops = itemOps<LanguageItem>(onChange, section.id);
  return (
    <div className="space-y-3">
      {section.items.length === 0 && <p className="text-sm text-muted-foreground">No languages yet.</p>}
      {section.items.map((item, idx) => (
        <div key={item.id} className="rounded-lg border bg-card p-3">
          <div className="flex items-end gap-2">
            <Field label="Language" className="flex-1">
              <Input value={item.name} onChange={(e) => ops.withItem(item.id, (it) => (it.name = e.target.value))} placeholder="English" />
            </Field>
            <Field label="Level" className="flex-1">
              <Input value={item.level} onChange={(e) => ops.withItem(item.id, (it) => (it.level = e.target.value))} placeholder="Professional (C1)" />
            </Field>
            <RowControls
              onUp={() => ops.moveItem(item.id, -1)}
              onDown={() => ops.moveItem(item.id, 1)}
              onRemove={() => ops.removeItem(item.id)}
              upDisabled={idx === 0}
              downDisabled={idx === section.items.length - 1}
            />
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => ops.addItem({ id: uid(), name: "", level: "" })}>
        <Plus /> Add language
      </Button>
    </div>
  );
}

type CustomSection = Extract<Section, { kind: "custom" }>;

function CustomEditor({ section, onChange }: { section: CustomSection; onChange: ChangeFn }) {
  const ops = itemOps<CustomItem>(onChange, section.id);
  return (
    <div className="space-y-3">
      {section.items.length === 0 && <p className="text-sm text-muted-foreground">No entries yet.</p>}
      <Accordion type="multiple" className="space-y-2">
        {section.items.map((item, idx) => (
          <AccordionItem key={item.id} value={item.id} className="rounded-lg border bg-card px-3">
            <div className="flex items-center gap-2">
              <AccordionTrigger className="flex-1 py-3 hover:no-underline">
                <span className="truncate text-left text-sm font-medium">{item.title || "Untitled entry"}</span>
              </AccordionTrigger>
              <RowControls
                onUp={() => ops.moveItem(item.id, -1)}
                onDown={() => ops.moveItem(item.id, 1)}
                onRemove={() => ops.removeItem(item.id)}
                upDisabled={idx === 0}
                downDisabled={idx === section.items.length - 1}
              />
            </div>
            <AccordionContent className="space-y-3 pb-4">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Title">
                  <Input value={item.title} onChange={(e) => ops.withItem(item.id, (it) => (it.title = e.target.value))} />
                </Field>
                <Field label="Subtitle">
                  <Input value={item.subtitle} onChange={(e) => ops.withItem(item.id, (it) => (it.subtitle = e.target.value))} />
                </Field>
                <Field label="Date">
                  <Input value={item.date} onChange={(e) => ops.withItem(item.id, (it) => (it.date = e.target.value))} />
                </Field>
                <Field label="Description" className="col-span-2">
                  <Textarea rows={2} value={item.description} onChange={(e) => ops.withItem(item.id, (it) => (it.description = e.target.value))} />
                </Field>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Button type="button" variant="outline" size="sm" onClick={() => ops.addItem({ id: uid(), title: "", subtitle: "", date: "", description: "" })}>
        <Plus /> Add entry
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dispatcher used by the content panel.                               */
/* ------------------------------------------------------------------ */
export function SectionEditor({ section, onChange }: { section: Section; onChange: ChangeFn }) {
  switch (section.kind) {
    case "experience":
      return <ExperienceEditor section={section} onChange={onChange} />;
    case "education":
      return <EducationEditor section={section} onChange={onChange} />;
    case "skills":
      return <SkillsEditor section={section} onChange={onChange} />;
    case "projects":
      return <ProjectsEditor section={section} onChange={onChange} />;
    case "certifications":
      return <CertificationsEditor section={section} onChange={onChange} />;
    case "languages":
      return <LanguagesEditor section={section} onChange={onChange} />;
    case "custom":
      return <CustomEditor section={section} onChange={onChange} />;
  }
}

export function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
