import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/history")({ component: HistoryPage });

type Conv = { id: string; title: string | null; updated_at: string; model: string | null };

function HistoryPage() {
  const [convs, setConvs] = useState<Conv[]>([]);
  const [q, setQ] = useState("");

  const load = async () => {
    const { data } = await supabase.from("conversations")
      .select("id, title, updated_at, model")
      .order("updated_at", { ascending: false });
    setConvs((data ?? []) as Conv[]);
  };
  useEffect(() => { void load(); }, []);

  const remove = async (id: string) => {
    const { error } = await supabase.from("conversations").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setConvs((c) => c.filter((x) => x.id !== id));
  };

  const filtered = convs.filter((c) => (c.title ?? "").toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">History</h1>
          <p className="text-muted-foreground">All your conversations.</p>
        </div>
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="max-w-xs" />
      </div>
      <div className="grid gap-3">
        {filtered.length === 0 && <p className="text-muted-foreground text-sm">No conversations yet.</p>}
        {filtered.map((c) => (
          <Card key={c.id} className="glass p-4 flex items-center justify-between">
            <Link to="/chat" search={{ c: c.id }} className="flex items-center gap-3 min-w-0 flex-1">
              <MessageSquare className="h-4 w-4 text-primary shrink-0" />
              <div className="min-w-0">
                <div className="font-medium truncate">{c.title || "Untitled"}</div>
                <div className="text-xs text-muted-foreground">{new Date(c.updated_at).toLocaleString()}</div>
              </div>
            </Link>
            <Button variant="ghost" size="sm" onClick={() => remove(c.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
