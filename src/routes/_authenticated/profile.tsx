import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({ component: ProfilePage });

function ProfilePage() {
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [created, setCreated] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      setEmail(u.user.email ?? "");
      setCreated(u.user.created_at ?? "");
      const { data: prof } = await supabase.from("profiles").select("display_name").eq("id", u.user.id).maybeSingle();
      if (prof) setDisplayName(prof.display_name ?? "");
    })();
  }, []);

  const save = async () => {
    setLoading(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { setLoading(false); return; }
    const { error } = await supabase.from("profiles").update({ display_name: displayName }).eq("id", u.user.id);
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Profile updated");
  };

  return (
    <div className="p-8 max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">Profile</h1>
      <Card className="glass p-6 space-y-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-2xl font-bold text-primary">
            {(displayName || email || "?").charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-semibold">{displayName || "Unnamed user"}</div>
            <div className="text-sm text-muted-foreground">{email}</div>
            {created && <div className="text-xs text-muted-foreground mt-1">Joined {new Date(created).toLocaleDateString()}</div>}
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="dn">Display name</Label>
          <Input id="dn" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </div>
        <Button onClick={save} disabled={loading} className="bg-primary hover:bg-primary/90">
          {loading ? "Saving…" : "Save"}
        </Button>
      </Card>
    </div>
  );
}
