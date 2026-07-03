import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { atomesusStreamChat, getDefaultModel, type ChatMessage } from "@/lib/atomesus.server";

const SYSTEM_PROMPT =
  "You are Reverse AI, an intelligent AI assistant created by UNRULYREVERSE. You provide accurate, helpful, and professional responses across coding, writing, research, learning, business, and creative tasks.";

type ChatRequest = {
  messages: ChatMessage[];
  conversationId?: string | null;
  model?: string;
  temperature?: number;
  max_tokens?: number;
};

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // AuthN via Supabase bearer
        const authHeader = request.headers.get("authorization") || "";
        const token = authHeader.replace(/^Bearer\s+/i, "");
        const SUPABASE_URL = process.env.SUPABASE_URL;
        const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
        if (!SUPABASE_URL || !SUPABASE_KEY) {
          return new Response("Server misconfigured", { status: 500 });
        }
        if (!token) return new Response("Unauthorized", { status: 401 });

        const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
          global: { headers: { Authorization: `Bearer ${token}` } },
          auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
        });
        const { data: userData, error: userErr } = await supabase.auth.getUser(token);
        if (userErr || !userData.user) return new Response("Unauthorized", { status: 401 });
        const userId = userData.user.id;

        let body: ChatRequest;
        try { body = (await request.json()) as ChatRequest; }
        catch { return new Response("Invalid JSON", { status: 400 }); }

        const inMsgs = Array.isArray(body.messages) ? body.messages : [];
        if (inMsgs.length === 0) return new Response("messages required", { status: 400 });

        // Ensure conversation
        let conversationId = body.conversationId || null;
        const lastUserMsg = [...inMsgs].reverse().find((m) => m.role === "user");
        if (!conversationId) {
          const title = (lastUserMsg?.content || "New chat").slice(0, 60);
          const { data: conv, error: cErr } = await supabase
            .from("conversations")
            .insert({ user_id: userId, title, model: body.model || getDefaultModel() })
            .select("id").single();
          if (cErr || !conv) return new Response(cErr?.message || "conv create failed", { status: 500 });
          conversationId = conv.id;
        }

        // Persist user message
        if (lastUserMsg) {
          await supabase.from("messages").insert({
            conversation_id: conversationId, user_id: userId,
            role: "user", content: lastUserMsg.content,
          });
        }

        // Build model input with system prompt
        const modelMessages: ChatMessage[] = [
          { role: "system", content: SYSTEM_PROMPT },
          ...inMsgs.filter((m) => m.role !== "system"),
        ];

        let upstream: Response;
        try {
          upstream = await atomesusStreamChat({
            messages: modelMessages,
            model: body.model,
            temperature: body.temperature,
            max_tokens: body.max_tokens,
          });
        } catch (err) {
          return new Response(JSON.stringify({ error: (err as Error).message }), {
            status: 502, headers: { "Content-Type": "application/json" },
          });
        }
        if (!upstream.ok || !upstream.body) {
          const t = await upstream.text().catch(() => "");
          return new Response(t || "Upstream error", { status: upstream.status || 502 });
        }

        // Transform OpenAI-compatible SSE stream -> plain text deltas
        // and persist the full assistant reply on completion.
        const encoder = new TextEncoder();
        const decoder = new TextDecoder();
        let assistantFull = "";
        const capturedConvId = conversationId;

        const stream = new ReadableStream({
          async start(controller) {
            const reader = upstream.body!.getReader();
            let buffer = "";
            try {
              // eslint-disable-next-line no-constant-condition
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const parts = buffer.split("\n");
                buffer = parts.pop() || "";
                for (const line of parts) {
                  const trimmed = line.trim();
                  if (!trimmed.startsWith("data:")) continue;
                  const data = trimmed.slice(5).trim();
                  if (data === "[DONE]") continue;
                  try {
                    const json = JSON.parse(data);
                    const delta = json?.choices?.[0]?.delta?.content
                      ?? json?.choices?.[0]?.message?.content
                      ?? "";
                    if (delta) {
                      assistantFull += delta;
                      controller.enqueue(encoder.encode(delta));
                    }
                  } catch { /* ignore malformed chunk */ }
                }
              }
            } catch (err) {
              console.error("[chat] stream error", err);
            } finally {
              try {
                if (assistantFull) {
                  await supabase.from("messages").insert({
                    conversation_id: capturedConvId, user_id: userId,
                    role: "assistant", content: assistantFull,
                  });
                  await supabase.from("conversations")
                    .update({ updated_at: new Date().toISOString() })
                    .eq("id", capturedConvId);
                }
              } catch (e) { console.error("[chat] persist error", e); }
              controller.close();
            }
          },
        });

        return new Response(stream, {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            "X-Conversation-Id": capturedConvId!,
          },
        });
      },
    },
  },
});
