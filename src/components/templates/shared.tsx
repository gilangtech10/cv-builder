"use client";

import type { ReactNode } from "react";
import { dateRange } from "@/lib/resume/plain-text";
import type { Resume, Section } from "@/lib/resume/types";

export function A4Page({
  children,
  fontScale,
  accent,
  className,
  style,
}: {
  children: ReactNode;
  fontScale: number;
  accent: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`bg-white text-neutral-900 shadow-lg ring-1 ring-black/10 ${className ?? ""}`}
      style={{
        width: "794px",
        minHeight: "1123px",
        fontSize: `${13.5 * fontScale}px`,
        lineHeight: 1.45,
        ...style,
        // accent is exposed via CSS var so nested elements can use it
        ["--cv-accent" as string]: accent,
      }}
    >
      {children}
    </div>
  );
}

export function SectionShell({
  title,
  children,
  titleClassName,
  className,
  titleStyle,
}: {
  title: string;
  children: ReactNode;
  titleClassName?: string;
  className?: string;
  titleStyle?: React.CSSProperties;
}) {
  return (
    <section className={className}>
      <h2 className={`font-semibold tracking-widest ${titleClassName ?? ""}`} style={titleStyle}>
        {title.toUpperCase()}
      </h2>
      {children}
    </section>
  );
}

export function DateText({ children, className, style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <span className={`text-[0.8em] whitespace-nowrap ${className ?? ""}`} style={style}>
      {children}
    </span>
  );
}

export function ItemDateRange({
  start,
  end,
  current,
  className,
}: {
  start: string;
  end: string;
  current?: boolean;
  className?: string;
}) {
  return (
    <DateText className={className}>
      {dateRange(start, end, current)}
    </DateText>
  );
}

export function BulletList({ bullets, className }: { bullets: string[]; className?: string }) {
  if (!bullets.length) return null;
  return (
    <ul className={`list-disc pl-5 my-1 space-y-0.5 ${className ?? ""}`}>
      {bullets.filter(Boolean).map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  );
}

export function visibleSections(resume: Resume): Section[] {
  return resume.sections.filter((s) => s.visible && s.items.length > 0);
}

export function joinNonEmpty(parts: (string | undefined | null)[], sep = " · "): string {
  return parts.filter(Boolean).join(sep);
}
