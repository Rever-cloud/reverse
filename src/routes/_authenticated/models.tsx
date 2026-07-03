import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/models")({ component: Models });
function Models() {
  const models = [
    { id: "default", name: "Reverse AI Default", desc: "Balanced reasoning + speed. Uses DEFAULT_MODEL server-side." },
    { id: "reverse-pro", name: "Reverse AI Pro", desc: "Deeper reasoning, longer context." },
    { id: "reverse-fast", name: "Reverse AI Fast", desc: "Optimized for low-latency chat." },
  ];
  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Models</h1>
        <p className="text-muted-foreground">Server routed via ATOMESUS with automatic key rotation.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {models.map((m) => (
          <Card key={m.id} className="glass p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold">{m.name}</div>
              <Badge variant="outline" className="border-primary/40 text-primary">Live</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{m.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
