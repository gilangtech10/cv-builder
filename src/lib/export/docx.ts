/**
 * DOCX export via the `docx` package. Simple, ATS-parsable Word layout —
 * real headings and real bullet lists, no text boxes or tables for content.
 */
import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import type { Resume, Section } from "@/lib/resume/types";
import { cvFileName, downloadBlob } from "./download";

interface DocxStyle {
  accent: string; // "RRGGBB"
  font: string;
  headerAlign: (typeof AlignmentType)[keyof typeof AlignmentType];
  nameSize: number; // half-points
  uppercaseTitles: boolean;
  titleColor: string;
}

function styleFor(resume: Resume): DocxStyle {
  const accent = resume.settings.accentColor.replace("#", "").toUpperCase();
  switch (resume.settings.template) {
    case "classic":
      return { accent, font: "Cambria", headerAlign: AlignmentType.CENTER, nameSize: 40, uppercaseTitles: true, titleColor: "111111" };
    case "minimal":
      return { accent, font: "Calibri", headerAlign: AlignmentType.LEFT, nameSize: 48, uppercaseTitles: false, titleColor: "444444" };
    case "modern":
    default:
      return { accent, font: "Calibri", headerAlign: AlignmentType.LEFT, nameSize: 44, uppercaseTitles: true, titleColor: accent };
  }
}

const GRAY = "595959";

function sectionHeading(title: string, style: DocxStyle): Paragraph {
  const text = style.uppercaseTitles ? title.toUpperCase() : title;
  return new Paragraph({
    spacing: { before: 240, after: 80 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: style.accent } },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 22,
        color: style.titleColor,
        font: style.font,
        characterSpacing: style.uppercaseTitles ? 20 : 0,
      }),
    ],
  });
}

function bulletPara(text: string, style: DocxStyle): Paragraph {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 40 },
    children: [new TextRun({ text, size: 20, font: style.font })],
  });
}

function metaRun(text: string, style: DocxStyle): TextRun {
  return new TextRun({ text, size: 18, color: GRAY, font: style.font });
}

function sectionParagraphs(section: Section, style: DocxStyle): Paragraph[] {
  const out: Paragraph[] = [];
  switch (section.kind) {
    case "experience":
      for (const it of section.items) {
        const dates = it.current
          ? `${it.startDate} — Present`
          : [it.startDate, it.endDate].filter(Boolean).join(" — ");
        out.push(
          new Paragraph({
            spacing: { before: 120, after: 20 },
            tabStops: [{ type: "right", position: 9360 }],
            children: [
              new TextRun({ text: it.role, bold: true, size: 21, font: style.font }),
              ...(it.company ? [new TextRun({ text: `  ·  ${it.company}`, size: 21, color: GRAY, font: style.font })] : []),
              new TextRun({ text: `\t${dates}`, size: 18, color: GRAY, font: style.font }),
            ],
          }),
          ...(it.location
            ? [new Paragraph({ children: [metaRun(it.location, style)], spacing: { after: 20 } })]
            : []),
          ...it.bullets.filter(Boolean).map((b) => bulletPara(b, style)),
        );
      }
      break;
    case "education":
      for (const it of section.items) {
        const dates = [it.startDate, it.endDate].filter(Boolean).join(" — ");
        out.push(
          new Paragraph({
            spacing: { before: 120, after: 20 },
            tabStops: [{ type: "right", position: 9360 }],
            children: [
              new TextRun({ text: it.degree, bold: true, size: 21, font: style.font }),
              new TextRun({ text: `\t${dates}`, size: 18, color: GRAY, font: style.font }),
            ],
          }),
          ...(it.school || it.location
            ? [new Paragraph({ children: [metaRun([it.school, it.location].filter(Boolean).join(", "), style)] })]
            : []),
          ...(it.detail ? [new Paragraph({ children: [new TextRun({ text: it.detail, size: 20, font: style.font })] })] : []),
        );
      }
      break;
    case "skills":
      for (const g of section.items) {
        out.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: `${g.name}: `, bold: true, size: 20, font: style.font }),
              new TextRun({ text: g.skills.join(", "), size: 20, font: style.font }),
            ],
          })
        );
      }
      break;
    case "projects":
      for (const it of section.items) {
        out.push(
          new Paragraph({
            spacing: { before: 120, after: 20 },
            tabStops: [{ type: "right", position: 9360 }],
            children: [
              new TextRun({ text: it.name, bold: true, size: 21, font: style.font }),
              new TextRun({ text: `\t${it.date ?? ""}`, size: 18, color: GRAY, font: style.font }),
            ],
          }),
          ...(it.link ? [new Paragraph({ children: [metaRun(it.link, style)] })] : []),
          ...(it.description ? [new Paragraph({ children: [new TextRun({ text: it.description, size: 20, font: style.font })] })] : []),
          ...it.highlights.filter(Boolean).map((h) => bulletPara(h, style)),
        );
      }
      break;
    case "certifications":
      for (const c of section.items) {
        out.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: c.name, bold: true, size: 20, font: style.font }),
              ...(c.issuer ? [new TextRun({ text: ` — ${c.issuer}`, size: 20, color: GRAY, font: style.font })] : []),
              ...(c.date ? [new TextRun({ text: ` (${c.date})`, size: 18, color: GRAY, font: style.font })] : []),
            ],
          })
        );
      }
      break;
    case "languages":
      out.push(
        new Paragraph({
          children: [
            new TextRun({
              text: section.items.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join("  ·  "),
              size: 20,
              font: style.font,
            }),
          ],
        })
      );
      break;
    case "custom":
      for (const it of section.items) {
        out.push(
          new Paragraph({
            spacing: { before: 120, after: 20 },
            tabStops: [{ type: "right", position: 9360 }],
            children: [
              ...(it.title ? [new TextRun({ text: it.title, bold: true, size: 21, font: style.font })] : []),
              ...(it.subtitle ? [new TextRun({ text: `  ·  ${it.subtitle}`, size: 21, color: GRAY, font: style.font })] : []),
              new TextRun({ text: `\t${it.date ?? ""}`, size: 18, color: GRAY, font: style.font }),
            ],
          }),
          ...(it.description ? [new Paragraph({ children: [new TextRun({ text: it.description, size: 20, font: style.font })] })] : []),
        );
      }
      break;
  }
  return out;
}

export async function exportDocx(resume: Resume): Promise<void> {
  const style = styleFor(resume);
  const b = resume.basics;

  const children: Paragraph[] = [
    new Paragraph({
      alignment: style.headerAlign,
      children: [
        new TextRun({ text: b.fullName || "Your Name", bold: true, size: style.nameSize, font: style.font }),
      ],
    }),
    ...(b.headline
      ? [
          new Paragraph({
            alignment: style.headerAlign,
            children: [new TextRun({ text: b.headline, size: 22, color: GRAY, font: style.font })],
          }),
        ]
      : []),
    new Paragraph({
      alignment: style.headerAlign,
      spacing: { after: 160 },
      children: [
        new TextRun({
          text: [b.email, b.phone, b.location, b.website, b.linkedin, b.github].filter(Boolean).join("  ·  "),
          size: 18,
          color: GRAY,
          font: style.font,
        }),
      ],
    }),
  ];

  if (b.summary.trim()) {
    children.push(sectionHeading("Summary", style));
    children.push(
      new Paragraph({ children: [new TextRun({ text: b.summary.trim(), size: 20, font: style.font })] })
    );
  }
  for (const section of resume.sections) {
    if (!section.visible || section.items.length === 0) continue;
    children.push(sectionHeading(section.title, style));
    children.push(...sectionParagraphs(section, style));
  }

  const doc = new Document({
    creator: b.fullName || "AI CV Builder",
    title: `${b.fullName || "CV"} — Resume`,
    sections: [{ properties: { page: { margin: { top: 720, bottom: 720, left: 900, right: 900 } } }, children }],
  });

  const blob = await Packer.toBlob(doc);
  downloadBlob(blob, cvFileName(resume, "docx"));
}
