import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { MessageSquare, FileText, FolderKanban, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({ component: Dashboard });

function Dashboard() {
  const [stats, setStats] = useState({ chats: 0, messages: 0, files: 0, prompts: 0, projects: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [c, m, f, p, pr] = await Promise.all([
        supabase.from("conversations").select("id", { count: "exact", head: true }),
        supabase.from("messages").select("id", { count: "exact", head: true }),
        supabase.from("uploads").select("id", { count: "exact", head: true }),
        supabase.from("saved_prompts").select("id", { count: "exact", head: true }),
        supabase.from("projects").select("id", { count: "exact", head: true }),
      ]);
      setStats({
        chats: c.count ?? 0, messages: m.count ?? 0, files: f.count ?? 0,
        prompts: p.count ?? 0, projects: pr.count ?? 0,
      });
      setLoading(false);
    })();
  }, []);

  const cards = [
    { label: "Conversations", value: stats.chats, icon: MessageSquare },
    { label: "Messages", value: stats.messages, icon: Sparkles },
    { label: "Files", value: stats.files, icon: FileText },
    { label: "Saved prompts", value: stats.prompts, icon: Sparkles },
    { label: "Projects", value: stats.projects, icon: FolderKanban },
  ];

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back to Reverse AI.</p>
        </div>
        <Link to="/chat"><Button className="bg-primary hover:bg-primary/90">Start a new chat</Button></Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="glass p-5">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
              <Icon className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-3 text-3xl font-bold">{loading ? "…" : value}</div>
          </Card>
        ))}
      </div>
      <Card className="glass p-6">
        <h2 className="font-semibold mb-2">Recent activity</h2>
        <p className="text-sm text-muted-foreground">Head to <Link to="/history" className="text-primary hover:underline">History</Link> for the full log.</p>
      </Card>
    </div>
  );
}
