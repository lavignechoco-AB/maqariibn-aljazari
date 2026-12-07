import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FileUp } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { useServerFn } from "@tanstack/react-start";
import { sendAnnouncementToTelegram } from "@/lib/telegram-fns";

const CATS = [
  { value: "general", label: "عام" },
  { value: "courses", label: "دورات" },
  { value: "activities", label: "أنشطة" },
  { value: "other", label: "أخرى" },
];

const EMPTY = { title: "", body: "", category: "general", image_url: "", pinned: false, published: true, date: "" };

export default function AnnouncementDialog({ open, onOpenChange, record, onSaved }) {
  const fileRef = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const notifyTelegram = useServerFn(sendAnnouncementToTelegram);

  useEffect(() => {
    if (!open) return;
    setForm(record ? { ...EMPTY, ...record } : { ...EMPTY, date: new Date().toISOString().slice(0, 10) });
  }, [open, record]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set("image_url", file_url);
      toast.success("تم رفع الصورة");
    } catch {
      toast.error("تعذّر رفع الصورة");
    }
    setUploading(false);
    e.target.value = "";
  };

  const submit = async () => {
    if (!form.title.trim()) return toast.error("اكتبي عنوان الإعلان");
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        body: form.body,
        category: form.category,
        image_url: form.image_url,
        pinned: !!form.pinned,
        published: !!form.published,
        date: form.date,
      };
      const saved = record?.id
        ? await base44.entities.Announcement.update(record.id, payload)
        : await base44.entities.Announcement.create(payload);
      toast.success(record ? "تم التحديث" : "تم نشر الإعلان");
      // يذهب الإعلان المنشور تلقائيًا إلى قناة التلغرام (إن لم يكن قد أُرسل سابقًا)
      if (payload.published && !record?.telegram_sent) {
        try {
          await notifyTelegram({ data: { id: saved.id } });
          toast.success("تم النشر على قناة التلغرام");
        } catch (e) {
          toast.warning(e?.message || "لم يُنشر على التلغرام، يمكنك إرساله من قائمة الإعلانات");
        }
      }
      onOpenChange(false);
      await onSaved();
    } catch (e) {
      toast.error(e?.message || "تعذّر الحفظ");
    }
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>{record ? "تعديل الإعلان" : "إعلان جديد"}</DialogTitle></DialogHeader>
        <div className="grid gap-4">
          <div className="space-y-2"><Label>العنوان</Label><Input value={form.title} onChange={(e) => set("title", e.target.value)} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>التصنيف</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CATS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>التاريخ</Label><Input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} /></div>
          </div>
          <div className="space-y-2"><Label>النص</Label><Textarea rows={5} value={form.body} onChange={(e) => set("body", e.target.value)} /></div>
          <div className="space-y-2">
            <Label>الصورة (اختياري)</Label>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={upload} />
            <Button type="button" size="sm" variant="outline" className="border-primary/30 text-primary" disabled={uploading} onClick={() => fileRef.current?.click()}>
              <FileUp className="ml-1 h-4 w-4" />{uploading ? "جارٍ الرفع..." : form.image_url ? "استبدال الصورة" : "رفع صورة"}
            </Button>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.pinned} onChange={(e) => set("pinned", e.target.checked)} />تثبيت في الأعلى</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={!!form.published} onChange={(e) => set("published", e.target.checked)} />منشور على الموقع</label>
          </div>
          <Button onClick={submit} disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}