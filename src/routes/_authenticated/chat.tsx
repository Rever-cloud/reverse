import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Send, Square, Copy, RotateCcw } from "lucide-react";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/_authenticated/chat")({
  component: ChatPage,
  validateSearch: (s: Record<string, unknown>) => ({ c: (s.c as string) || undefined }),
});

type Msg = { role: "user" | "assistant"; content: string };

function ChatPage() {
  const { c: initialConvId } = Route.useSearch();
  const [conversationId, setConversationId] = useState<string | null>(initialConvId ?? null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!conversationId) { setMessages([]); return; }
    (async () => {
      const { data } = await supabase.from("messages")
        .select("role, content").eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });
      if (data) setMessages(data.map((r) => ({ role: r.role as "user" | "assistant", content: r.content })));
    })();
  }, [conversationId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const send = async (retryLast?: boolean) => {
    if (streaming) return;
    let outgoing = messages;
    let userText = input.trim();
    if (retryLast) {
      const lastUser = [...messages].reverse().find((m) => m.role === "user");
      if (!lastUser) return;
      userText = lastUser.content;
      // strip trailing assistant message for regeneration
      const idx = messages.map((m) => m.role).lastIndexOf("assistant");
      outgoing = idx >= 0 ? messages.slice(0, idx) : messages;
    } else {
      if (!userText) return;
      const next: Msg[] = [...messages, { role: "user", content: userText }];
      outgoing = next;
      setMessages(next);
      setInput("");
    }

    setMessages([...outgoing, { role: "assistant", content: "" }]);
    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const { data: sess } = await supabase.auth.getSession();
      const token = sess.session?.access_token;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          conversationId,
          messages: outgoing.map((m) => ({ role: m.role, content: m.content })),
        }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const t = await res.text();
        throw new Error(t || `Request failed: ${res.status}`);
      }
      const convHeader = res.headers.get("X-Conversation-Id");
      if (convHeader && !conversationId) setConversationId(convHeader);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: "assistant", content: acc };
          return copy;
        });
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        toast.error((err as Error).message);
        setMessages((prev) => {
          const copy = [...prev];
          if (copy[copy.length - 1]?.role === "assistant" && !copy[copy.length - 1].content) {
            copy[copy.length - 1] = { role: "assistant", content: "_Something went wrong. Try again._" };
          }
          return copy;
        });
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const stop = () => abortRef.current?.abort();

  return (
    <div className="flex flex-col h-screen">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border/60 bg-background/70 backdrop-blur">
        <Logo size={28} />
        <div>
          <div className="font-semibold">Reverse AI</div>
          <div className="text-xs text-muted-foreground">by UNRULYREVERSE</div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground py-20">
              <Logo size={56} className="mx-auto mb-4" />
              <p className="text-lg">Ask Reverse AI anything.</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : "flex"}>
              <Card className={`glass max-w-[85%] px-4 py-3 ${m.role === "user" ? "border-primary/40" : ""}`}>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">{m.role}</div>
                <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-black/60 prose-pre:border prose-pre:border-border">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content || (streaming && i === messages.length - 1 ? "▍" : "")}</ReactMarkdown>
                </div>
                {m.role === "assistant" && !!m.content && !streaming && (
                  <div className="mt-2 flex gap-1">
                    <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(m.content); toast.success("Copied"); }}>
                      <Copy className="h-3 w-3 mr-1" /> Copy
                    </Button>
                    {i === messages.length - 1 && (
                      <Button size="sm" variant="ghost" onClick={() => send(true)}>
                        <RotateCcw className="h-3 w-3 mr-1" /> Regenerate
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border/60 bg-background/80 backdrop-blur p-4">
        <div className="max-w-3xl mx-auto flex gap-2 items-end">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); }
            }}
            placeholder="Message Reverse AI…"
            className="min-h-[52px] max-h-40 resize-none bg-background/60"
          />
          {streaming ? (
            <Button onClick={stop} variant="outline"><Square className="h-4 w-4" /></Button>
          ) : (
            <Button onClick={() => send()} className="bg-primary hover:bg-primary/90"><Send className="h-4 w-4" /></Button>
          )}
        </div>
      </div>
    </div>
  );
}
