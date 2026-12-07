import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Megaphone, Pencil, Pin, Plus, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { useServerFn } from "@tanstack/react-start";
import { sendAnnouncementToTelegram } from "@/lib/telegram-fns";
import AnnouncementDialog from "@/components/admin/AnnouncementDialog";

const CATS = { general: "عام", courses: "دورات", activities: "أنشطة", other: "أخرى" };

export default function AnnouncementsPanel() {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [sending, setSending] = useState("");
  const notifyTelegram = useServerFn(sendAnnouncementToTelegram);

  const sendTelegram = async (row) => {
    setSending(row.id);
    try {
      await notifyTelegram({ data: { id: row.id } });
      toast.success("تم النشر على قناة التلغرام");
      await load();
    } catch (e) {
      toast.error(e?.message || "تعذّر النشر على التلغرام");
    }
    setSending("");
  };

  const load = useCallback(async () => {
    const list = await base44.entities.Announcement.list("-created_date", 100);
    setRows(list.items || list);
  }, []);
  useEffect(() => { load(); }, [load]);

  const toggle = async (row, key) => {
    try {
      await base44.entities.Announcement.update(row.id, { [key]: !row[key] });
      await load();
    } catch (e) {
      toast.error(e?.message || "تعذّر التحديث");
    }
  };

  const del = async (row) => {
    if (!confirm("حذف هذا الإعلان؟")) return;
    try {
      await base44.entities.Announcement.delete(row.id);
      toast.success("تم الحذف");
      await load();
    } catch (e) {
      toast.error(e?.message || "تعذّر الحذف");
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary"><Megaphone className="h-5 w-5 text-accent" />الإعلانات</h2>
        <div className="flex items-center gap-2">
          <Link to="/announcements" className="text-sm text-primary underline underline-offset-4">عرض الصفحة</Link>
          <Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="ml-1 h-4 w-4" />إعلان جديد</Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">لا توجد إعلانات بعد.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3 py-2">
              <div className="min-w-0">
                <p className="flex items-center gap-1 font-medium">{r.pinned && <Pin className="h-3.5 w-3.5 text-accent" />}{r.title}</p>
                <p className="text-xs text-muted-foreground">
                  {CATS[r.category] || r.category} • {r.published ? "منشور" : "مسودة"}
                  {r.telegram_sent ? " • على التلغرام" : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button size="sm" variant="ghost" className="text-xs text-primary" disabled={sending === r.id} onClick={() => sendTelegram(r)}>
                  <Send className="ml-1 h-3.5 w-3.5" />{sending === r.id ? "جارٍ الإرسال..." : "تلغرام"}
                </Button>
                <Button size="sm" variant="ghost" className="text-xs text-primary" onClick={() => toggle(r, "published")}>{r.published ? "إخفاء" : "نشر"}</Button>
                <Button size="sm" variant="ghost" className="text-xs text-accent" onClick={() => toggle(r, "pinned")}>{r.pinned ? "إلغاء التثبيت" : "تثبيت"}</Button>
                <Button size="icon" variant="ghost" className="text-accent hover:bg-accent/10" onClick={() => { setEditing(r); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => del(r)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AnnouncementDialog open={open} onOpenChange={setOpen} record={editing} onSaved={load} />
    </div>
  );
}