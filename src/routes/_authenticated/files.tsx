import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/files")({ component: FilesPage });
function FilesPage() {
  return (
    <div className="p-8 space-y-4">
      <h1 className="text-3xl font-bold">Files</h1>
      <p className="text-muted-foreground">Upload PDFs, docs, spreadsheets, and images.</p>
      <Card className="glass p-8 text-sm text-muted-foreground">
        File uploads (PDF, DOCX, TXT, CSV, XLSX, PNG, JPG) will appear here.
      </Card>
    </div>
  );
}
