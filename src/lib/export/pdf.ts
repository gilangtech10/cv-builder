/**
 * PDF export via pdfmake.
 * Produces a text-based (selectable, parser-readable) PDF — not a rasterised
 * image — so ATS software can read the content. Template identity is carried
 * through style knobs so every template exports with its own look.
 */
import type { Resume, Section } from "@/lib/resume/types";
import { cvFileName, downloadBlob } from "./download";

interface PdfStyle {
  accent: string; // hex without '#'
  headerAlign: "left" | "center";
  nameSize: number;
  headerBand: boolean;
  sectionTitleColor: string;
  sectionTitleSpacing: number;
  ruleStyle: "accent" | "gray" | "none";
  margin: [number, number, number, number];
}

function styleFor(resume: Resume): PdfStyle {
  const accent = resume.settings.accentColor.replace("#", "").toUpperCase();
  switch (resume.settings.template) {
    case "classic":
      return {
        accent,
        headerAlign: "center",
        nameSize: 20,
        headerBand: false,
        sectionTitleColor: "111111",
        sectionTitleSpacing: 1.2,
        ruleStyle: "gray",
        margin: [42, 46, 42, 46],
      };
    case "minimal":
      return {
        accent,
        headerAlign: "left",
        nameSize: 24,
        headerBand: false,
        sectionTitleColor: "555555",
        sectionTitleSpacing: 2,
        ruleStyle: "none",
        margin: [54, 52, 54, 52],
      };
    case "modern":
    default:
      return {
        accent,
        headerAlign: "left",
        nameSize: 22,
        headerBand: true,
        sectionTitleColor: accent,
        sectionTitleSpacing: 1,
        ruleStyle: "accent",
        margin: [0, 40, 0, 40],
      };
  }
}

const GRAY = "666666";
const LIGHT = "999999";

function sectionTitle(text: string, style: PdfStyle, fontScale: number) {
  const title = {
    text: text.toUpperCase(),
    fontSize: 10 * fontScale,
    bold: true,
    color: style.sectionTitleColor,
    characterSpacing: style.sectionTitleSpacing,
    margin: [0, 10, 0, 4],
  };
  if (style.ruleStyle === "none") return [title];
  const lineColor = style.ruleStyle === "accent" ? style.accent : "DDDDDD";
  return [
    {
      table: {
        widths: ["*"],
        body: [
          [
            {
              stack: [title],
              border: [false, false, false, true],
              lineWidth: { bottom: 1 },
              lineColor: { bottom: lineColor },
            },
          ],
        ],
      },
      layout: {
        hLineWidth: () => 1,
        vLineWidth: () => 0,
        hLineColor: (i: number) => (i === 1 ? lineColor : "transparent"),
        paddingLeft: () => 0,
        paddingRight: () => 0,
        paddingTop: () => 0,
        paddingBottom: () => 0,
      },
      margin: [0, 8, 0, 0],
    },
  ];
}

function twoCol(left: unknown, right: unknown): unknown {
  return {
    columns: [
      { text: left, alignment: "left" },
      { text: right, alignment: "right" },
    ],
    margin: [0, 6, 0, 1],
  };
}

function bullets(lines: string[], fontScale: number): unknown[] {
  if (!lines.length) return [];
  return [
    {
      ul: lines.map((b) => ({
        text: b,
        fontSize: 9.5 * fontScale,
        lineHeight: 1.25,
        margin: [0, 1, 0, 1],
      })),
      margin: [0, 2, 0, 0],
    },
  ];
}

function experienceItem(item: Record<string, string | boolean | string[]>, style: PdfStyle, fontScale: number): unknown[] {
  const dates = item.current ? `${item.startDate} — Present` : [item.startDate, item.endDate].filter(Boolean).join(" — ");
  const role = {
    text: [
      { text: String(item.role || ""), bold: true },
      item.company ? { text: `  ·  ${item.company}`, color: GRAY } : {},
      item.location ? { text: `   (${item.location})`, color: LIGHT, italics: true } : {},
    ],
  };
  return [
    twoCol(role, { text: String(dates), color: GRAY, fontSize: 9 * fontScale }),
    ...bullets((item.bullets as string[]) ?? [], fontScale),
  ];
}

function educationItem(item: Record<string, string>, fontScale: number): unknown[] {
  const dates = [item.startDate, item.endDate].filter(Boolean).join(" — ");
  return [
    twoCol(
      { text: [{ text: item.degree || "", bold: true }] },
      { text: dates, color: GRAY, fontSize: 9 * fontScale }
    ),
    ...(item.school || item.location
      ? [
          {
            text: [item.school, item.location].filter(Boolean).join(", "),
            color: GRAY,
            fontSize: 9.5 * fontScale,
          },
        ]
      : []),
    ...(item.detail ? [{ text: item.detail, fontSize: 9.5 * fontScale, margin: [0, 2, 0, 0] }] : []),
  ];
}

function projectItem(item: Record<string, string | string[]>, fontScale: number): unknown[] {
  return [
    twoCol(
      { text: [{ text: item.name || "", bold: true }] },
      { text: String(item.date ?? ""), color: GRAY, fontSize: 9 * fontScale }
    ),
    ...(item.link ? [{ text: String(item.link), color: styleAccentForLinks, fontSize: 9 * fontScale, margin: [0, 0, 0, 1] }] : []),
    ...(item.description ? [{ text: String(item.description), fontSize: 9.5 * fontScale }] : []),
    ...bullets((item.highlights as string[]) ?? [], fontScale),
  ];
}

let styleAccentForLinks = "2563EB";

function sectionContent(section: Section, style: PdfStyle, fontScale: number): unknown[] {
  switch (section.kind) {
    case "experience":
      return section.items.flatMap((it) =>
        experienceItem(it as unknown as Record<string, string | boolean | string[]>, style, fontScale)
      );
    case "education":
      return section.items.flatMap((it) => educationItem(it as unknown as Record<string, string>, fontScale));
    case "skills":
      return section.items.map((g) => ({
        text: [
          { text: `${g.name}: `, bold: true },
          { text: g.skills.join(", ") },
        ],
        fontSize: 9.5 * fontScale,
        margin: [0, 1.5, 0, 1.5],
      }));
    case "projects":
      return section.items.flatMap((it) => projectItem(it as unknown as Record<string, string | string[]>, fontScale));
    case "certifications":
      return section.items.map((c) => ({
        text: [
          { text: c.name, bold: true },
          c.issuer ? { text: ` — ${c.issuer}`, color: GRAY } : {},
          c.date ? { text: ` (${c.date})`, color: LIGHT } : {},
        ],
        fontSize: 9.5 * fontScale,
        margin: [0, 1.5, 0, 1.5],
      }));
    case "languages":
      return [
        {
          text: section.items
            .map((l) => (l.level ? `${l.name} (${l.level})` : l.name))
            .join("  ·  "),
          fontSize: 9.5 * fontScale,
        },
      ];
    case "custom":
      return section.items.flatMap((it) => {
        const parts: unknown[] = [];
        const titleBits = [
          it.title ? { text: it.title, bold: true } : null,
          it.subtitle ? { text: `  ·  ${it.subtitle}`, color: GRAY } : null,
        ].filter(Boolean);
        if (titleBits.length) {
          parts.push(
            twoCol({ text: titleBits }, { text: it.date ?? "", color: GRAY, fontSize: 9 * fontScale })
          );
        }
        if (it.description) {
          parts.push({ text: it.description, fontSize: 9.5 * fontScale, margin: [0, 1, 0, 0] });
        }
        return parts;
      });
  }
}

export function buildPdfDefinition(resume: Resume): Record<string, unknown> {
  const style = styleFor(resume);
  styleAccentForLinks = style.accent;
  const fs = resume.settings.fontScale;
  const b = resume.basics;

  const contactBits = [b.email, b.phone, b.location, b.website, b.linkedin, b.github].filter(Boolean);
  const headerStack: unknown[] = [
    { text: b.fullName || "Your Name", fontSize: style.nameSize * fs, bold: true, alignment: style.headerAlign },
    ...(b.headline
      ? [{ text: b.headline, fontSize: 11 * fs, color: style.headerBand ? "FFFFFF" : GRAY, alignment: style.headerAlign, margin: [2, 2, 0, 0] }]
      : []),
    ...(contactBits.length
      ? [
          {
            text: contactBits.join("  ·  "),
            fontSize: 9 * fs,
            color: style.headerBand ? "F0F6FF" : GRAY,
            alignment: style.headerAlign,
            margin: [4, 4, 0, 0],
          },
        ]
      : []),
  ];

  const bodyChildren: unknown[] = [];
  if (b.summary.trim()) {
    bodyChildren.push(...sectionTitle("Summary", style, fs));
    bodyChildren.push({ text: b.summary.trim(), fontSize: 9.5 * fs, lineHeight: 1.3 });
  }
  for (const section of resume.sections) {
    if (!section.visible || section.items.length === 0) continue;
    bodyChildren.push(...sectionTitle(section.title, style, fs));
    bodyChildren.push(...sectionContent(section, style, fs));
  }

  if (style.headerBand) {
    return {
      content: [
        {
          table: {
            widths: ["*"],
            body: [
              [
                {
                  stack: headerStack,
                  fillColor: style.accent,
                  border: [false, false, false, false],
                  margin: [40, 26, 40, 26],
                },
              ],
            ],
          },
          layout: {
            hLineWidth: () => 0,
            vLineWidth: () => 0,
            paddingLeft: () => 0,
            paddingRight: () => 0,
            paddingTop: () => 0,
            paddingBottom: () => 0,
          },
        },
        { stack: bodyChildren, margin: [40, 10, 40, 0] },
      ],
      defaultStyle: { font: "Roboto", fontSize: 10 * fs, color: "222222" },
      pageSize: "A4",
      pageMargins: [40, 24, 40, 40] as [number, number, number, number],
      info: { title: `${b.fullName || "CV"} — Resume` },
    };
  }

  return {
    content: [
      { stack: headerStack, margin: [0, 0, 0, 6] },
      { stack: bodyChildren, margin: [0, 6, 0, 0] },
    ],
    defaultStyle: { font: "Roboto", fontSize: 10 * fs, color: "222222" },
    pageSize: "A4",
    pageMargins: style.margin,
    info: { title: `${b.fullName || "CV"} — Resume` },
  };
}

export async function exportPdf(resume: Resume): Promise<void> {
  const [{ default: pdfMake }, { default: vfsModule }] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
  ]);
  /* The vfs_fonts module shape differs between pdfmake versions:
     { "pdfMake": { vfs } } (0.2.x) | { default: { "<Font>.ttf": base64, … } } (0.3.x). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mod: any = vfsModule;
  const vfs = mod?.pdfMake?.vfs ?? mod?.default?.pdfMake?.vfs ?? mod?.default ?? mod;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pm: any = pdfMake;
  pm.vfs = vfs;
  // Await the generated blob so failures surface and the download is complete.
  const blob = await pm.createPdf(buildPdfDefinition(resume)).getBlob();
  downloadBlob(blob, cvFileName(resume, "pdf"));
}
