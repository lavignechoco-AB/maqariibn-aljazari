import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";

export default function ProfileCard({ user, onSaved }) {
  const [form, setForm] = useState({ full_name: user.full_name || "", phone: user.phone || "" });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({ full_name: form.full_name, phone: form.phone });
      await onSaved();
      toast.success("تم حفظ بياناتك");
    } catch (e) {
      toast.error(e?.message || "تعذّر الحفظ");
    }
    setSaving(false);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-heading text-lg font-bold text-primary">بياناتي</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2"><Label>الاسم الكامل</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
        <div className="space-y-2"><Label>رقم الجوال</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="05xxxxxxxx" /></div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">البريد الإلكتروني: {user.email}</p>
      <Button size="sm" className="mt-4" onClick={save} disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ البيانات"}</Button>
    </div>
  );
}