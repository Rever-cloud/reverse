import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/settings")({ component: SettingsPage });

function SettingsPage() {
  const [temperature, setTemperature] = useState(0.7);
  const [model, setModel] = useState("default");
  const [accent, setAccent] = useState("#E50914");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("user_settings").select("*").maybeSingle();
      if (data) {
        setTemperature(Number(data.temperature ?? 0.7));
        setModel(data.default_model ?? "default");
        setAccent(data.accent ?? "#E50914");
      }
    })();
  }, []);

  const save = async () => {
    setLoading(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) { setLoading(false); return; }
    const { error } = await supabase.from("user_settings").upsert({
      user_id: u.user.id,
      temperature, default_model: model, accent,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Settings saved");
  };

  return (
    <div className="p-8 max-w-2xl space-y-6">
      <h1 className="text-3xl font-bold">Settings</h1>
      <Card className="glass p-6 space-y-6">
        <div className="space-y-2">
          <Label>Temperature ({temperature.toFixed(2)})</Label>
          <Slider value={[temperature]} min={0} max={2} step={0.05} onValueChange={(v) => setTemperature(v[0])} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="model">Default model</Label>
          <Input id="model" value={model} onChange={(e) => setModel(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="accent">Accent color</Label>
          <Input id="accent" type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-10 w-24" />
        </div>
        <Button onClick={save} disabled={loading} className="bg-primary hover:bg-primary/90">
          {loading ? "Saving…" : "Save"}
        </Button>
      </Card>
    </div>
  );
}
