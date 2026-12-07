import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FileUp } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from "@/api/base44Client";
import ProgramStatsEditor from "@/components/admin/ProgramStatsEditor";

const EMPTY = { year: "", order: "", beneficiaries: "", programs_count: "", teachers_count: "", image_url: "", intro: "", closing: "", programs: [] };

export default function AchievementDialog({ open, onOpenChange, record, onSaved }) {
  const fileRef = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(record ? { ...EMPTY, ...record, programs: record.programs || [] } : EMPTY);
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
    if (!form.year.trim()) return toast.error("اكتبي العام");
    setSaving(true);
    try {
      const payload = {
        year: form.year,
        order: form.order === "" ? 0 : Number(form.order),
        beneficiaries: form.beneficiaries === "" ? 0 : Number(form.beneficiaries),
        programs_count: form.programs_count === "" ? 0 : Number(form.programs_count),
        teachers_count: form.teachers_count === "" ? 0 : Number(form.teachers_count),
        image_url: form.image_url,
        intro: form.intro,
        closing: form.closing,
        programs: form.programs.filter((p) => p.name?.trim()).map((p) => ({ name: p.name, beneficiaries: Number(p.beneficiaries) || 0 })),
      };
      if (record?.id) await base44.entities.AchievementYear.update(record.id, payload);
      else await base44.entities.AchievementYear.create(payload);
      toast.success(record ? "تم التحديث" : "تمت إضافة العام");
      onOpenChange(false);
      await onSaved();
    } catch (e) {
      toast.error(e?.message || "تعذّر الحفظ");
    }
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader><DialogTitle>{record ? "تعديل إنجازات العام" : "إضافة عام جديد"}</DialogTitle></DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label>العام</Label><Input value={form.year} onChange={(e) => set("year", e.target.value)} placeholder="1448هـ" /></div>
            <div className="space-y-2"><Label>الترتيب</Label><Input type="number" value={form.order} onChange={(e) => set("order", e.target.value)} placeholder="3" /></div>
            <div className="space-y-2"><Label>عدد المستفيدات</Label><Input type="number" min="0" value={form.beneficiaries} onChange={(e) => set("beneficiaries", e.target.value)} /></div>
            <div className="space-y-2"><Label>عدد البرامج</Label><Input type="number" min="0" value={form.programs_count} onChange={(e) => set("programs_count", e.target.value)} /></div>
            <div className="space-y-2"><Label>عدد المعلمات</Label><Input type="number" min="0" value={form.teachers_count} onChange={(e) => set("teachers_count", e.target.value)} /></div>
          </div>

          <div className="space-y-2">
            <Label>صورة العام (اختياري)</Label>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={upload} />
            <Button type="button" size="sm" variant="outline" className="border-primary/30 text-primary" disabled={uploading} onClick={() => fileRef.current?.click()}>
              <FileUp className="ml-1 h-4 w-4" />{uploading ? "جارٍ الرفع..." : form.image_url ? "استبدال الصورة" : "رفع صورة"}
            </Button>
          </div>

          <div className="space-y-2"><Label>النص التعريفي</Label><Textarea rows={5} value={form.intro} onChange={(e) => set("intro", e.target.value)} /></div>
          <div className="space-y-2"><Label>النص الختامي</Label><Textarea rows={4} value={form.closing} onChange={(e) => set("closing", e.target.value)} /></div>

          <ProgramStatsEditor items={form.programs} onChange={(v) => set("programs", v)} />

          <Button onClick={submit} disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}