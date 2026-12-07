import { useRef, useState } from "react";
import { toast } from "sonner";
import { FileUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { base44 } from "@/api/base44Client";

export default function CertificateFilesEditor({ label, items, onChange, withName = false }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      onChange([...items, { name: withName ? file.name : "", file_uri }]);
      toast.success("تم رفع الملف");
    } catch {
      toast.error("تعذّر رفع الملف");
    }
    setUploading(false);
    e.target.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <input ref={inputRef} type="file" className="hidden" onChange={upload} accept="image/*,.pdf" />
        <Button type="button" size="sm" variant="outline" className="border-primary/30 text-primary" disabled={uploading} onClick={() => inputRef.current?.click()}>
          <FileUp className="ml-1 h-4 w-4" />{uploading ? "جارٍ الرفع..." : "رفع ملف"}
        </Button>
      </div>
      {items.map((f, i) => (
        <div key={f.file_uri + i} className="flex items-center gap-2">
          {withName ? (
            <Input placeholder="اسم الملف" value={f.name} onChange={(e) => onChange(items.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)))} />
          ) : (
            <span className="flex-1 truncate rounded-md bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">تم رفع الملف</span>
          )}
          <Button type="button" size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => onChange(items.filter((_, idx) => idx !== i))}><X className="h-4 w-4" /></Button>
        </div>
      ))}
    </div>
  );
}