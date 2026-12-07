import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { restoreVersion } from "@/lib/contentApi";

export default function VersionsPanel({ onRestored, refreshKey }) {
  const [items, setItems] = useState([]);
  const load = useCallback(async () => {
    const r = await base44.entities.ContentVersion.list("-created_date", 50);
    setItems(r.items || r);
  }, []);
  useEffect(() => { load(); }, [load, refreshKey]);

  const restore = async (v) => {
    await restoreVersion(v);
    await onRestored();
    await load();
    toast.success("تم استرجاع المحتوى السابق");
  };

  if (!items.length) return <p className="text-muted-foreground">لا توجد نسخ سابقة بعد. تُحفظ نسخة تلقائيًا عند كل تعديل أو حذف.</p>;
  return (
    <div className="space-y-2">
      {items.map((v) => (
        <div key={v.id} className="flex items-center gap-3 rounded-xl border bg-card p-3">
          <History className="h-4 w-4 text-accent" />
          <div className="flex-1 text-sm">
            <p className="font-medium">{v.kind === "identity" ? "الهوية المؤسسية" : "برنامج"} — {v.label}</p>
            <p className="text-xs text-muted-foreground">{new Date(v.created_date).toLocaleString("ar-SA")}</p>
          </div>
          <Button size="sm" variant="outline" onClick={() => restore(v)}>استرجاع</Button>
        </div>
      ))}
    </div>
  );
}