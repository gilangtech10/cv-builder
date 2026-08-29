"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ContentPanel } from "@/components/builder/content-panel";
import { SectionsPanel } from "@/components/builder/sections-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useHydrated } from "@/hooks/use-hydrated";
import { useResumeStore } from "@/lib/resume/store";
import { sampleMaster } from "@/lib/resume/sample";
import { toast } from "sonner";
import { ArrowLeft, Info, Sparkles } from "lucide-react";

/**
 * Master Career Profile — the single source of career facts that new CV
 * versions are created from. Same structured JSON shape as a CV version.
 */
export default function ProfilePage() {
  const hydrated = useHydrated();
  const master = useResumeStore((s) => s.master);
  const updateMaster = useResumeStore((s) => s.updateMaster);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex h-14 items-center gap-3 border-b bg-background px-4">
        <Button asChild variant="ghost" size="icon-sm">
          <Link href="/" aria-label="Back to dashboard">
            <ArrowLeft />
          </Link>
        </Button>
        <Separator orientation="vertical" className="h-6" />
        <h1 className="text-base font-semibold">Master Career Profile</h1>
        <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
          <Info className="size-3.5" />
          Everything here feeds new CV versions — keep it complete and factual.
        </span>
        <div className="ml-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              updateMaster((d) => {
                const m = sampleMaster();
                Object.assign(d, m);
              });
              toast.success("Sample career data loaded into the master profile");
            }}
          >
            <Sparkles /> Fill with sample data
          </Button>
        </div>
      </header>

      {!hydrated ? (
        <p className="py-16 text-center text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="mx-auto w-full max-w-3xl px-6 py-6">
          <Tabs defaultValue="content" className="flex flex-col gap-4">
            <TabsList className="w-fit">
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="sections">Sections</TabsTrigger>
            </TabsList>
            <TabsContent value="content">
              <ContentPanel resume={master} onChange={(fn) => updateMaster(fn)} />
            </TabsContent>
            <TabsContent value="sections">
              <div className="rounded-lg border bg-card p-4">
                <SectionsPanel resume={master} onChange={(fn) => updateMaster(fn)} />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}
