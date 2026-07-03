// Server-only ATOMESUS provider with automatic API key rotation.
// The frontend never sees any of these values.

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

function collectKeys(): string[] {
  const keys: string[] = [];
  for (let i = 1; i <= 7; i++) {
    const k = process.env[`ATOMESUS_API_KEY_${i}`];
    if (k && k.trim()) keys.push(k.trim());
  }
  return keys;
}

export function getDefaultModel(): string {
  return process.env.DEFAULT_MODEL || "gpt-4o-mini";
}

/**
 * Attempts an OpenAI-compatible streaming chat completion, rotating through
 * every configured ATOMESUS key on failure. Returns the first successful
 * upstream Response (streaming SSE body). Throws if all keys fail.
 */
export async function atomesusStreamChat(opts: {
  messages: ChatMessage[];
  model?: string;
  temperature?: number;
  max_tokens?: number;
  signal?: AbortSignal;
}): Promise<Response> {
  const baseUrl = (process.env.ATOMESUS_BASE_URL || "").replace(/\/$/, "");
  if (!baseUrl) throw new Error("ATOMESUS_BASE_URL is not configured");
  const keys = collectKeys();
  if (keys.length === 0) throw new Error("No ATOMESUS_API_KEY_* configured");

  const url = `${baseUrl}/chat/completions`;
  const body = JSON.stringify({
    model: opts.model || getDefaultModel(),
    messages: opts.messages,
    temperature: opts.temperature ?? 0.7,
    max_tokens: opts.max_tokens,
    stream: true,
  });

  const failures: string[] = [];
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${key}`,
        },
        body,
        signal: opts.signal,
      });
      if (res.ok && res.body) return res;
      const text = await res.text().catch(() => "");
      failures.push(`key#${i + 1} status=${res.status}`);
      // Only rotate on auth/quota/5xx errors; return other client errors as-is
      if (res.status !== 401 && res.status !== 403 && res.status !== 429 && res.status < 500) {
        console.error(`[atomesus] non-retryable failure ${res.status}: ${text.slice(0, 200)}`);
        return new Response(text || "Upstream error", { status: res.status });
      }
      console.warn(`[atomesus] key #${i + 1} failed (${res.status}), rotating…`);
    } catch (err) {
      failures.push(`key#${i + 1} err=${(err as Error).message}`);
      console.warn(`[atomesus] key #${i + 1} threw`, err);
    }
  }
  console.error(`[atomesus] all ${keys.length} keys failed: ${failures.join("; ")}`);
  throw new Error("All AI provider keys failed. Please try again later.");
}
