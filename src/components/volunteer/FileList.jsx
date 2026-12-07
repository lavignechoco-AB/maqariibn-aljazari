import { toast } from "sonner";
import { FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";

export default function FileList({ files = [], onRemove, openLabel = "فتح", removeLabel = "حذف" }) {
  const open = async (file_uri) => {
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri });
      window.open(signed_url, "_blank");
    } catch {
      toast.error("تعذّر فتح الملف");
    }
  };

  if (!files.length) return null;

  return (
    <ul className="space-y-2">
      {files.map((f, i) => (
        <li key={f.file_uri || i} className="flex items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3 py-2">
          <span className="flex min-w-0 items-center gap-2 text-sm">
            <FileText className="h-4 w-4 shrink-0 text-destructive" />
            <span className="truncate">{f.name}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <Button type="button" size="sm" variant="ghost" className="text-primary" onClick={() => open(f.file_uri)}>{openLabel}</Button>
            {onRemove && (
              <Button type="button" size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => onRemove(i)} aria-label={removeLabel}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}