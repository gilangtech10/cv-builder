"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import logo from "@/app/icon.png";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useHydrated } from "@/hooks/use-hydrated";
import { analyzeAts } from "@/lib/ats/score";
import { parseResumeJson } from "@/lib/export/json";
import { useResumeStore } from "@/lib/resume/store";
import { sampleResume } from "@/lib/resume/sample";
import { useUiStore } from "@/lib/ui-store";
import {
  Copy,
  FileJson,
  FolderOpen,
  MoreVertical,
  Pencil,
  Plus,
  Settings2,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";

function VersionCard({ id }: { id: string }) {
  const router = useRouter();
  const version = useResumeStore((s) => s.versions.find((v) => v.id === id));
  const duplicateVersion = useResumeStore((s) => s.duplicateVersion);
  const deleteVersion = useResumeStore((s) => s.deleteVersion);
  const updateVersion = useResumeStore((s) => s.updateVersion);

  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState("");

  if (!version) return null;

  const updated = new Date(version.updatedAt).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  const ats = version.jobDescription.trim()
    ? analyzeAts(version, version.jobDescription).score
    : null;
  const itemCount = version.sections.reduce((n, s) => n + s.items.length, 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="truncate text-base">{version.name}</CardTitle>
            <CardDescription className="truncate">
              {version.targetRole || "No target role set"}
            </CardDescription>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Version actions">
                <MoreVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  setNameDraft(version.name);
                  setRenameOpen(true);
                }}
              >
                <Pencil /> Rename
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  duplicateVersion(version.id);
                  toast.success("Version duplicated");
                }}
              >
                <Copy /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Badge variant="secondary" className="capitalize">
            {version.settings.template}
          </Badge>
          <Badge variant="outline">{itemCount} entries</Badge>
          {ats !== null && (
            <Badge
              variant={ats >= 75 ? "default" : "outline"}
              className={ats >= 75 ? "" : "border-amber-500/50 text-amber-600"}
            >
              ATS {ats}
            </Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">Updated {updated}</span>
        <Button size="sm" onClick={() => router.push(`/builder/${version.id}`)}>
          <FolderOpen /> Open
        </Button>
      </CardFooter>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Rename CV version</DialogTitle>
            <DialogDescription>Give this tailored version a clear name.</DialogDescription>
          </DialogHeader>
          <Input
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            placeholder='e.g. "Frontend — Acme Corp"'
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                updateVersion(version.id, (d) => (d.name = nameDraft.trim() || d.name));
                setRenameOpen(false);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{version.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This CV version will be permanently removed. Your Master Career Profile is not affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => {
                deleteVersion(version.id);
                toast.success("Version deleted");
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}

export default function DashboardPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const versions = useResumeStore((s) => s.versions);
  const master = useResumeStore((s) => s.master);
  const createVersion = useResumeStore((s) => s.createVersion);
  const importVersion = useResumeStore((s) => s.importVersion);
  const updateMaster = useResumeStore((s) => s.updateMaster);
  const setAiSettingsOpen = useUiStore((s) => s.setAiSettingsOpen);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const masterEmpty =
    !master.basics.fullName && master.sections.every((s) => s.items.length === 0);

  function newCv() {
    const id = createVersion();
    router.push(`/builder/${id}`);
  }

  function loadSample() {
    const sample = sampleResume();
    const id = createVersion({ from: sample, name: sample.name });
    updateMaster((d) => {
      const copy = structuredClone(sample);
      copy.id = "master";
      copy.name = "Master Career Profile";
      copy.jobDescription = "";
      Object.assign(d, copy);
    });
    toast.success("Sample CV loaded — explore and edit freely");
    router.push(`/builder/${id}`);
  }

  async function onImportFile(file: File) {
    try {
      const text = await file.text();
      const resume = parseResumeJson(text);
      const id = importVersion(resume);
      toast.success(`Imported “${resume.name}”`);
      router.push(`/builder/${id}`);
    } catch (err) {
      toast.error("Import failed", {
        description: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-10">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Image src={logo} alt="" className="size-8 rounded-md ring-1 ring-foreground/10" />
            AI CV Builder
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Structured JSON CVs, tailored per job — ATS-scored, AI-polished, never fabricated.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="AI settings"
                onClick={() => setAiSettingsOpen(true)}
              >
                <Settings2 />
              </Button>
            </TooltipTrigger>
            <TooltipContent>AI settings</TooltipContent>
          </Tooltip>
          <Button asChild variant="outline">
            <Link href="/profile">
              <UserRound /> Master profile
            </Link>
          </Button>
          <Button onClick={newCv}>
            <Plus /> New CV
          </Button>
        </div>
      </header>

      <main className="mt-8">
        {!hydrated ? (
          <p className="py-16 text-center text-sm text-muted-foreground">Loading…</p>
        ) : versions.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-16 text-center">
            <p className="text-lg font-medium">No CV versions yet</p>
            <p className="max-w-md text-sm text-muted-foreground">
              Start from your Master Career Profile, or load a sample CV to explore the
              builder, ATS scoring, AI improvements and exports.
            </p>
            <div className="flex gap-2">
              <Button onClick={newCv}>
                <Plus /> Create a CV
              </Button>
              <Button variant="outline" onClick={loadSample}>
                <Sparkles /> Load sample CV
              </Button>
              <Button variant="ghost" onClick={() => fileInputRef.current?.click()}>
                <FileJson /> Import JSON
              </Button>
            </div>
            {masterEmpty && (
              <p className="text-xs text-muted-foreground">
                Tip: fill in your Master Career Profile once — every new CV version starts from it.
              </p>
            )}
          </div>
        ) : (
          <>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-medium text-muted-foreground">
                CV versions ({versions.length})
              </h2>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
                  <FileJson /> Import JSON
                </Button>
                {masterEmpty && (
                  <Button variant="ghost" size="sm" onClick={loadSample}>
                    <Sparkles /> Load sample
                  </Button>
                )}
                <Button size="sm" onClick={newCv}>
                  <Plus /> New CV
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {versions.map((v) => (
                <VersionCard key={v.id} id={v.id} />
              ))}
            </div>
          </>
        )}
      </main>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void onImportFile(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
