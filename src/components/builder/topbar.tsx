"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { exportDocx } from "@/lib/export/docx";
import { exportJson } from "@/lib/export/json";
import { exportPdf } from "@/lib/export/pdf";
import type { Resume } from "@/lib/resume/types";
import { useUiStore } from "@/lib/ui-store";
import { ArrowLeft, Check, FileDown, FileText, FileType2, Settings2 } from "lucide-react";
import { useState } from "react";

export function BuilderTopbar({
  resume,
  onChange,
}: {
  resume: Resume;
  onChange: (fn: (draft: Resume) => void) => void;
}) {
  const setAiSettingsOpen = useUiStore((s) => s.setAiSettingsOpen);
  const [exporting, setExporting] = useState<string | null>(null);

  async function doExport(kind: "pdf" | "docx" | "json") {
    setExporting(kind);
    try {
      if (kind === "pdf") await exportPdf(resume);
      else if (kind === "docx") await exportDocx(resume);
      else exportJson(resume);
      toast.success(`Exported ${kind.toUpperCase()} — check your downloads.`);
    } catch (err) {
      console.error(err);
      toast.error(`Export failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setExporting(null);
    }
  }

  return (
    <header className="flex h-14 items-center gap-3 border-b bg-background px-4">
      <Button asChild variant="ghost" size="icon-sm">
        <Link href="/" aria-label="Back to dashboard">
          <ArrowLeft />
        </Link>
      </Button>
      <Separator orientation="vertical" className="h-6" />
      <Input
        value={resume.name}
        onChange={(e) => onChange((d) => (d.name = e.target.value))}
        className="h-8 w-48 font-medium sm:w-64"
        aria-label="CV version name"
      />
      <Input
        value={resume.targetRole}
        onChange={(e) => onChange((d) => (d.targetRole = e.target.value))}
        placeholder="Target role…"
        className="hidden h-8 w-44 md:block"
        aria-label="Target role"
      />
      <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
        <Check className="size-3.5 text-green-600" /> Autosaved
      </span>

      <div className="ml-auto flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon-sm" onClick={() => setAiSettingsOpen(true)} aria-label="AI settings">
              <Settings2 />
            </Button>
          </TooltipTrigger>
          <TooltipContent>AI settings</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" disabled={exporting !== null}>
              <FileDown />
              {exporting ? "Exporting…" : "Export"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Download CV</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => doExport("pdf")}>
              <FileText /> PDF (text-based, ATS-readable)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => doExport("docx")}>
              <FileType2 /> DOCX (Microsoft Word)
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => doExport("json")}>
              <FileDown /> JSON (structured data backup)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
