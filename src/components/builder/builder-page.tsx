"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AtsPanel } from "@/components/builder/ats-panel";
import { BuilderTopbar } from "@/components/builder/topbar";
import { ContentPanel } from "@/components/builder/content-panel";
import { DesignPanel } from "@/components/builder/design-panel";
import { SectionsPanel } from "@/components/builder/sections-panel";
import { ResumePreview } from "@/components/templates/registry";
import { useHydrated } from "@/hooks/use-hydrated";
import { useResumeStore } from "@/lib/resume/store";
import { cn } from "@/lib/utils";
import { Maximize2, ScanSearch, PenLine, Palette } from "lucide-react";

const TABS = [
  { id: "content", label: "Content", icon: PenLine },
  { id: "sections", label: "Sections", icon: ScanSearch },
  { id: "design", label: "Design", icon: Palette },
  { id: "ats", label: "ATS & Tailoring", icon: ScanSearch },
];

export function BuilderPage({ id }: { id: string }) {
  const hydrated = useHydrated();
  const version = useResumeStore((s) => s.versions.find((v) => v.id === id));
  const updateVersion = useResumeStore((s) => s.updateVersion);

  const previewRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.7);

  const fit = () => {
    const w = previewRef.current?.clientWidth ?? 794;
    setZoom(Math.min(1, Math.max(0.3, (w - 48) / 794)));
  };
  useEffect(() => {
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  if (!hydrated) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (!version) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
        <p className="text-lg font-medium">CV version not found</p>
        <p className="text-sm text-muted-foreground">
          It may have been deleted. Head back to the dashboard.
        </p>
        <Button asChild variant="outline">
          <Link href="/">Go to dashboard</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <BuilderTopbar resume={version} onChange={(fn) => updateVersion(id, fn)} />
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(400px,470px)_1fr]">
        <div className="min-h-0 border-r bg-muted/30">
          <Tabs defaultValue="content" className="flex h-full min-h-0 flex-col gap-0">
            <div className="border-b bg-background p-2">
              <TabsList className="w-full justify-start">
                {TABS.map((t) => (
                  <TabsTrigger key={t.id} value={t.id}>
                    {t.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            <ScrollArea className="min-h-0 flex-1">
              <div className="p-4">
                <TabsContent value="content">
                  <ContentPanel resume={version} onChange={(fn) => updateVersion(id, fn)} />
                </TabsContent>
                <TabsContent value="sections">
                  <SectionsPanel resume={version} onChange={(fn) => updateVersion(id, fn)} />
                </TabsContent>
                <TabsContent value="design">
                  <DesignPanel resume={version} onChange={(fn) => updateVersion(id, fn)} />
                </TabsContent>
                <TabsContent value="ats">
                  <AtsPanel resume={version} onChange={(fn) => updateVersion(id, fn)} />
                </TabsContent>
              </div>
            </ScrollArea>
          </Tabs>
        </div>

        <div className="flex min-h-0 flex-col">
          <div className="flex items-center justify-between border-b bg-background px-4 py-1.5">
            <span className="text-xs text-muted-foreground">Live preview — A4</span>
            <div className="flex items-center gap-1">
              {[0.5, 0.75, 1].map((z) => (
                <Button
                  key={z}
                  variant="ghost"
                  size="xs"
                  onClick={() => setZoom(z)}
                  className={cn(zoom === z && "bg-muted text-foreground")}
                >
                  {z * 100}%
                </Button>
              ))}
              <Button variant="ghost" size="icon-xs" onClick={fit} aria-label="Fit to width">
                <Maximize2 />
              </Button>
            </div>
          </div>
          <div ref={previewRef} className="min-h-0 flex-1 overflow-auto bg-muted/50 p-6">
            <div
              className="mx-auto"
              style={{ width: `${794 * zoom}px` }}
            >
              <div style={{ zoom }}>
                <ResumePreview resume={version} zoom={1} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
