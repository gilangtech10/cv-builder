"use client";

import { create } from "zustand";

interface UiState {
  aiSettingsOpen: boolean;
  setAiSettingsOpen: (open: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  aiSettingsOpen: false,
  setAiSettingsOpen: (open) => set({ aiSettingsOpen: open }),
}));
