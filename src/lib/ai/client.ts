import { useAiSettingsStore, type AiSettings } from "./settings-store";

export class AiError extends Error {
  constructor(
    message: string,
    public readonly kind: "missing-config" | "network" | "api" | "parse"
  ) {
    super(message);
    this.name = "AiError";
  }
}

export function assertConfigured(settings: AiSettings) {
  if (!settings.baseUrl || !settings.model) {
    throw new AiError(
      "AI is not configured. Set the provider base URL and model in Settings.",
      "missing-config"
    );
  }
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/** Minimal OpenAI-compatible chat client (OpenAI, Groq, Ollama, vLLM, …). */
export async function chat(
  messages: ChatMessage[],
  opts?: { json?: boolean; temperature?: number }
): Promise<string> {
  const { settings } = useAiSettingsStore.getState();
  assertConfigured(settings);

  const url = `${settings.baseUrl.replace(/\/+$/, "")}/chat/completions`;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (settings.apiKey) headers.Authorization = `Bearer ${settings.apiKey}`;

  const body: Record<string, unknown> = {
    model: settings.model,
    messages,
    temperature: opts?.temperature ?? 0.4,
  };
  if (opts?.json) body.response_format = { type: "json_object" };

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
  } catch {
    throw new AiError(
      `Could not reach the AI endpoint at ${url}. Check the base URL, your connection, and CORS support of the provider.`,
      "network"
    );
  }

  if (!res.ok) {
    // Some providers reject response_format — retry once without it.
    if (opts?.json && res.status === 400) {
      return chat(messages, { ...opts, json: false });
    }
    let detail = "";
    try {
      const data = await res.json();
      detail = data?.error?.message ?? JSON.stringify(data).slice(0, 300);
    } catch {
      detail = res.statusText;
    }
    throw new AiError(`AI request failed (${res.status}): ${detail}`, "api");
  }

  const data = await res.json();
  const content: string | undefined = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new AiError("The AI returned an empty response.", "parse");
  }
  return content;
}

/** Parse a JSON object out of a model response, tolerating code fences. */
export function parseJsonResponse<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Fall back to the first {...} block.
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1)) as T;
      } catch {
        /* fallthrough */
      }
    }
    throw new AiError(
      "Could not parse the AI response as JSON. Try again or use another model.",
      "parse"
    );
  }
}
