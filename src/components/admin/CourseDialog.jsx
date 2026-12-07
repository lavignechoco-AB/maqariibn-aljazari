import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveCourse } from "@/lib/server-fns";

const EMPTY = { title: "", program: "", teacher_id: "", teacher_name: "", schedule: "", start_date: "", capacity: "", zoom_link: "", description: "", status: "open" };

export default function CourseDialog({ open, onOpenChange, course, members, programs, onSaved }) {
  const save = useServerFn(saveCourse);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(course ? { ...EMPTY, ...course, capacity: course.capacity ?? "" } : EMPTY);
  }, [open, course]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const teachers = members.filter((m) => m.member_role === "teacher");

  const pickTeacher = (id) => {
    const t = members.find((m) => m.id === id);
    setForm((f) => ({ ...f, teacher_id: id, teacher_name: t?.full_name || "" }));
  };

  const submit = async () => {
    if (!form.title.trim()) return toast.error("اكتبي عنوان الدورة");
    setSaving(true);
    try {
      await save({ data: { ...form, capacity: form.capacity ? Number(form.capacity) : undefined, id: course?.id } });
      toast.success(course ? "تم تحديث الدورة" : "تمت إضافة الدورة");
      onOpenChange(false);
      await onSaved();
    } catch (e) {
      toast.error(e?.message || "تعذّر الحفظ");
    }
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>{course ? "تعديل الدورة" : "دورة جديدة"}</DialogTitle></DialogHeader>
        <div className="grid gap-4">
          <div className="space-y-2"><Label>عنوان الدورة</Label><Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="حفظ جزء عمّ" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>البرنامج</Label>
              <Select value={form.program} onValueChange={(v) => set("program", v)}>
                <SelectTrigger><SelectValue placeholder="اختاري البرنامج" /></SelectTrigger>
                <SelectContent>{programs.map((p) => <SelectItem key={p.id || p.title} value={p.title}>{p.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>المعلمة</Label>
              <Select value={form.teacher_id} onValueChange={pickTeacher}>
                <SelectTrigger><SelectValue placeholder="اختاري المعلمة" /></SelectTrigger>
                <SelectContent>{teachers.map((t) => <SelectItem key={t.id} value={t.id}>{t.full_name || t.email}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>الموعد</Label><Input value={form.schedule} onChange={(e) => set("schedule", e.target.value)} placeholder="الأحد والثلاثاء ٥ عصرًا" /></div>
            <div className="space-y-2"><Label>تاريخ البدء</Label><Input type="date" value={form.start_date || ""} onChange={(e) => set("start_date", e.target.value)} /></div>
            <div className="space-y-2"><Label>الحد الأقصى للطالبات</Label><Input type="number" min="1" value={form.capacity} onChange={(e) => set("capacity", e.target.value)} /></div>
            <div className="space-y-2">
              <Label>حالة التسجيل</Label>
              <Select value={form.status} onValueChange={(v) => set("status", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="open">مفتوح</SelectItem><SelectItem value="closed">مغلق</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2"><Label>رابط القاعة (Zoom)</Label><Input value={form.zoom_link} onChange={(e) => set("zoom_link", e.target.value)} placeholder="https://zoom.us/j/..." dir="ltr" /></div>
          <div className="space-y-2"><Label>وصف الدورة</Label><Textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} /></div>
          <Button onClick={submit} disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ الدورة"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}