"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AiError } from "@/lib/ai/client";
import { useUiStore } from "@/lib/ui-store";

/**
 * Runs an AI action with consistent loading state + error toasts.
 * A missing-config error offers a one-click jump to the settings dialog.
 */
export function useAiRun() {
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const setAiSettingsOpen = useUiStore((s) => s.setAiSettingsOpen);

  async function run(
    key: string,
    action: () => Promise<void>,
    successMsg?: string
  ): Promise<void> {
    setPendingKey(key);
    try {
      await action();
      if (successMsg) toast.success(successMsg);
    } catch (err) {
      if (err instanceof AiError && err.kind === "missing-config") {
        toast.warning(err.message, {
          action: { label: "Open Settings", onClick: () => setAiSettingsOpen(true) },
        });
      } else if (err instanceof AiError) {
        toast.error("AI request failed", { description: err.message });
      } else {
        toast.error(String(err));
      }
    } finally {
      setPendingKey(null);
    }
  }

  return { run, pendingKey };
}
