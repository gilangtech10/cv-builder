"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AiError, chat } from "@/lib/ai/client";
import {
  PROVIDER_PRESETS,
  useAiSettingsStore,
  type ProviderPreset,
} from "@/lib/ai/settings-store";
import { useUiStore } from "@/lib/ui-store";
import { Loader2 } from "lucide-react";

const PRESETS: ProviderPreset[] = ["openai", "groq", "ollama", "custom"];

export function AiSettingsDialog() {
  const open = useUiStore((s) => s.aiSettingsOpen);
  const setOpen = useUiStore((s) => s.setAiSettingsOpen);
  const { settings, update, applyPreset } = useAiSettingsStore();
  const [testing, setTesting] = useState(false);
  const preset = PROVIDER_PRESETS[settings.preset];

  async function testConnection() {
    setTesting(true);
    try {
      await chat([{ role: "user", content: "Reply with exactly: OK" }], { temperature: 0 });
      toast.success(`Connected to ${preset.label} — model "${settings.model}" responded.`);
    } catch (err) {
      const msg = err instanceof AiError ? err.message : String(err);
      toast.error("Connection test failed", { description: msg });
    } finally {
      setTesting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>AI Settings</DialogTitle>
          <DialogDescription>
            Connect any OpenAI-compatible provider. Keys are stored only in this
            browser (localStorage) and sent directly to the provider.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Provider</Label>
            <Select value={settings.preset} onValueChange={(v) => applyPreset(v as ProviderPreset)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRESETS.map((p) => (
                  <SelectItem key={p} value={p}>
                    {PROVIDER_PRESETS[p].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{preset.hint}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ai-base-url">Base URL</Label>
            <Input
              id="ai-base-url"
              placeholder="https://api.openai.com/v1"
              value={settings.baseUrl}
              onChange={(e) => update({ baseUrl: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              Chat completions endpoint = this URL + <code>/chat/completions</code>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ai-key">API Key</Label>
            <Input
              id="ai-key"
              type="password"
              placeholder={preset.needsKey ? "Required" : "Optional for local providers"}
              value={settings.apiKey}
              onChange={(e) => update({ apiKey: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ai-model">Model</Label>
            <Input
              id="ai-model"
              placeholder="gpt-4o-mini"
              value={settings.model}
              onChange={(e) => update({ model: e.target.value })}
            />
          </div>

          <div className="flex justify-between pt-2">
            <Button variant="outline" onClick={testConnection} disabled={testing}>
              {testing && <Loader2 className="size-4 animate-spin" />}
              Test connection
            </Button>
            <Button onClick={() => setOpen(false)}>Done</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
