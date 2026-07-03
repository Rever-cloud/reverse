import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/workspace")({ component: WS });
function WS() {
  return (
    <div className="p-8 space-y-4">
      <h1 className="text-3xl font-bold">Workspace</h1>
      <p className="text-muted-foreground">Projects, saved prompts, and notes.</p>
      <Card className="glass p-8 text-sm text-muted-foreground">
        Workspace is coming online. Create projects, save prompts, and organize generated content here.
      </Card>
    </div>
  );
}
