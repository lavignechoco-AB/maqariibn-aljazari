import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { BarChart3, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import AchievementDialog from "@/components/admin/AchievementDialog";

export default function AchievementsPanel() {
  const [years, setYears] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    setYears(await base44.entities.AchievementYear.list("order", 100));
  }, []);
  useEffect(() => { load(); }, [load]);

  const del = async (y) => {
    if (!confirm(`حذف إنجازات ${y.year}؟`)) return;
    try {
      await base44.entities.AchievementYear.delete(y.id);
      toast.success("تم الحذف");
      await load();
    } catch (e) {
      toast.error(e?.message || "تعذّر الحذف");
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary"><BarChart3 className="h-5 w-5 text-accent" />إنجازات الأعوام</h2>
        <div className="flex items-center gap-2">
          <Link to="/achievements" className="text-sm text-primary underline underline-offset-4">عرض الصفحة</Link>
          <Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="ml-1 h-4 w-4" />عام جديد</Button>
        </div>
      </div>

      {years.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">لم تُضف إنجازات بعد.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {years.map((y) => (
            <li key={y.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3 py-2">
              <div>
                <p className="font-medium">{y.year}</p>
                <p className="text-xs text-muted-foreground">
                  المستفيدات: {y.beneficiaries || 0} • البرامج: {y.programs_count || 0} • المعلمات: {y.teachers_count || 0} • برامج موزعة: {(y.programs || []).length}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost" className="text-accent hover:bg-accent/10" onClick={() => { setEditing(y); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => del(y)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AchievementDialog open={open} onOpenChange={setOpen} record={editing} onSaved={load} />
    </div>
  );
}