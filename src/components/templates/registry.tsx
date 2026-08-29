"use client";

import type { Resume, TemplateId } from "@/lib/resume/types";
import { ClassicTemplate } from "./classic";
import { ModernTemplate } from "./modern";
import { MinimalTemplate } from "./minimal";

export const TEMPLATES: {
  id: TemplateId;
  name: string;
  description: string;
}[] = [
  {
    id: "modern",
    name: "Modern",
    description: "Accent header band, coloured headings. Great for tech roles.",
  },
  {
    id: "classic",
    name: "Classic",
    description: "Serif, centred header, ruled sections. Timeless and conservative.",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Airy, light typography. Content-first and understated.",
  },
];

/**
 * Pure presentation layer: renders the structured resume JSON with the
 * selected template. No editing logic lives here.
 */
export function ResumePreview({
  resume,
  zoom = 1,
}: {
  resume: Resume;
  zoom?: number;
}) {
  switch (resume.settings.template) {
    case "classic":
      return <Scaled zoom={zoom}><ClassicTemplate resume={resume} /></Scaled>;
    case "minimal":
      return <Scaled zoom={zoom}><MinimalTemplate resume={resume} /></Scaled>;
    case "modern":
    default:
      return <Scaled zoom={zoom}><ModernTemplate resume={resume} /></Scaled>;
  }
}

function Scaled({ zoom, children }: { zoom: number; children: React.ReactNode }) {
  return (
    <div
      style={{
        transform: `scale(${zoom})`,
        transformOrigin: "top center",
        height: zoom === 1 ? undefined : undefined,
      }}
    >
      {children}
    </div>
  );
}
