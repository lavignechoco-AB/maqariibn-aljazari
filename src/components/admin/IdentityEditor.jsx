import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ImageField from "@/components/admin/ImageField";
import { saveIdentity } from "@/lib/contentApi";

export default function IdentityEditor({ identity, record, onSaved }) {
  const [f, setF] = useState(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setF({ ...identity, goals: identity.goals.join("\n"), achievements: identity.achievements.join("\n\n") });
  }, [identity]);
  if (!f) return null;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const lines = (t, sep) => t.split(sep).map((s) => s.trim()).filter(Boolean);

  const save = async () => {
    setSaving(true);
    await saveIdentity(record, {
      name: f.name, intro: f.intro, logo_url: f.logo_url || "", vision: f.vision, mission: f.mission,
      goals: lines(f.goals, "\n"), achievements: lines(f.achievements, /\n\s*\n/),
    });
    await onSaved();
    setSaving(false);
    toast.success("تم حفظ الهوية المؤسسية");
  };

  return (
    <div className="space-y-5">
      <ImageField label="شعار المعهد" value={f.logo_url} onChange={(u) => setF({ ...f, logo_url: u })} />
      <div className="space-y-2"><Label>اسم المعهد</Label><Input value={f.name} onChange={set("name")} /></div>
      <div className="space-y-2"><Label>النبذة التعريفية</Label><Textarea rows={3} value={f.intro} onChange={set("intro")} /></div>
      <div className="space-y-2"><Label>الرؤية</Label><Textarea rows={2} value={f.vision} onChange={set("vision")} /></div>
      <div className="space-y-2"><Label>الرسالة</Label><Textarea rows={4} value={f.mission} onChange={set("mission")} /></div>
      <div className="space-y-2"><Label>الأهداف (كل هدف في سطر)</Label><Textarea rows={7} value={f.goals} onChange={set("goals")} /></div>
      <div className="space-y-2"><Label>إنجازات المعهد (افصلي بين الفقرات بسطر فارغ)</Label><Textarea rows={14} value={f.achievements} onChange={set("achievements")} /></div>
      <Button onClick={save} disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ التعديلات"}</Button>
    </div>
  );
}