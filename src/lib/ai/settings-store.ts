"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ProviderPreset = "openai" | "groq" | "ollama" | "custom";

export interface AiSettings {
  preset: ProviderPreset;
  baseUrl: string;
  apiKey: string;
  model: string;
}

export const PROVIDER_PRESETS: Record<
  ProviderPreset,
  { label: string; baseUrl: string; model: string; needsKey: boolean; hint: string }
> = {
  openai: {
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    needsKey: true,
    hint: "Get an API key at platform.openai.com. The key is stored only in your browser.",
  },
  groq: {
    label: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
    needsKey: true,
    hint: "Free tier available at console.groq.com.",
  },
  ollama: {
    label: "Ollama (local)",
    baseUrl: "http://localhost:11434/v1",
    model: "llama3.1",
    needsKey: false,
    hint: "Run `ollama serve` locally — no API key needed, data never leaves your machine.",
  },
  custom: {
    label: "Custom (OpenAI-compatible)",
    baseUrl: "",
    model: "",
    needsKey: false,
    hint: "Any endpoint exposing /chat/completions (vLLM, LM Studio, OpenRouter, …).",
  },
};

export const DEFAULT_AI_SETTINGS: AiSettings = {
  preset: "openai",
  baseUrl: PROVIDER_PRESETS.openai.baseUrl,
  apiKey: "",
  model: PROVIDER_PRESETS.openai.model,
};

interface AiSettingsStore {
  settings: AiSettings;
  update: (patch: Partial<AiSettings>) => void;
  applyPreset: (preset: ProviderPreset) => void;
}

export const useAiSettingsStore = create<AiSettingsStore>()(
  persist(
    (set) => ({
      settings: DEFAULT_AI_SETTINGS,
      update: (patch) =>
        set((state) => ({ settings: { ...state.settings, ...patch } })),
      applyPreset: (preset) =>
        set((state) => ({
          settings: {
            ...state.settings,
            preset,
            baseUrl: PROVIDER_PRESETS[preset].baseUrl,
            model: PROVIDER_PRESETS[preset].model,
          },
        })),
    }),
    { name: "ai-cv-builder-ai-settings-v1" }
  )
);
