import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createResume, createSection, normalizeResume, uid } from "./defaults";
import type { Resume, SectionKind } from "./types";

/**
 * Central state: one Master Career Profile + any number of CV versions.
 * Every update goes through a draft-mutating callback over a structured
 * clone, so callers can write natural imperative code.
 */
interface ResumeStore {
  master: Resume;
  versions: Resume[];

  updateMaster: (fn: (draft: Resume) => void) => void;
  updateVersion: (id: string, fn: (draft: Resume) => void) => void;
  getVersion: (id: string) => Resume | undefined;

  createVersion: (opts?: { name?: string; from?: Resume }) => string;
  duplicateVersion: (id: string) => string | undefined;
  deleteVersion: (id: string) => void;
  /** Import a Resume JSON (file upload). Returns the new version id. */
  importVersion: (json: unknown) => string;
  resetAll: () => void;
}

function touch(d: Resume) {
  d.updatedAt = new Date().toISOString();
}

function deepUpdate<T extends Resume>(resume: T, fn: (draft: Resume) => void): T {
  const draft = structuredClone(resume);
  fn(draft);
  touch(draft);
  return draft;
}

export const useResumeStore = create<ResumeStore>()(
  persist(
    (set, get) => ({
      master: {
        ...createResume({ name: "Master Career Profile" }),
        id: "master",
      },
      versions: [],

      updateMaster: (fn) =>
        set((state) => ({ master: deepUpdate(state.master, fn) })),

      updateVersion: (id, fn) =>
        set((state) => ({
          versions: state.versions.map((v) =>
            v.id === id ? deepUpdate(v, fn) : v
          ),
        })),

      getVersion: (id) => get().versions.find((v) => v.id === id),

      createVersion: (opts) => {
        const source = opts?.from ?? get().master;
        const version = createResume({ from: source, name: opts?.name ?? "New CV" });
        set((state) => ({ versions: [version, ...state.versions] }));
        return version.id;
      },

      duplicateVersion: (id) => {
        const source = get().versions.find((v) => v.id === id);
        if (!source) return undefined;
        const copy = createResume({ from: source });
        set((state) => {
          const idx = state.versions.findIndex((v) => v.id === id);
          const next = [...state.versions];
          next.splice(idx + 1, 0, copy);
          return { versions: next };
        });
        return copy.id;
      },

      deleteVersion: (id) =>
        set((state) => ({
          versions: state.versions.filter((v) => v.id !== id),
        })),

      importVersion: (json) => {
        const imported = normalizeResume(json);
        imported.id = uid();
        imported.name = imported.name || "Imported CV";
        set((state) => ({ versions: [imported, ...state.versions] }));
        return imported.id;
      },

      resetAll: () =>
        set({
          master: { ...createResume({ name: "Master Career Profile" }), id: "master" },
          versions: [],
        }),
    }),
    { name: "ai-cv-builder-store-v1" }
  )
);

/* ---------- generic section/item helpers used by editors ---------- */

export function addSection(draft: Resume, kind: SectionKind, title?: string) {
  draft.sections.push(createSection(kind, title));
}

export function removeSection(draft: Resume, sectionId: string) {
  draft.sections = draft.sections.filter((s) => s.id !== sectionId);
}

export function moveSection(draft: Resume, sectionId: string, dir: -1 | 1) {
  const idx = draft.sections.findIndex((s) => s.id === sectionId);
  const next = idx + dir;
  if (idx < 0 || next < 0 || next >= draft.sections.length) return;
  const sections = [...draft.sections];
  [sections[idx], sections[next]] = [sections[next], sections[idx]];
  draft.sections = sections;
}

export function toggleSectionVisible(draft: Resume, sectionId: string) {
  const s = draft.sections.find((x) => x.id === sectionId);
  if (s) s.visible = !s.visible;
}

export function renameSection(draft: Resume, sectionId: string, title: string) {
  const s = draft.sections.find((x) => x.id === sectionId);
  if (s) s.title = title;
}
