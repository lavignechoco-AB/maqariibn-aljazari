import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { MEMBER_ROLES, roleLabel, ROLE_BADGE } from "@/lib/roles";
import useIdentity from "@/hooks/useIdentity";

export const Route = createFileRoute("/_site/join")({
  head: () => ({ meta: [{ title: "طلب الانتساب" }] }),
  component: JoinPage,
});

function JoinPage() {
  const { user, isLoadingAuth, navigateToLogin } = useAuth();
  const { programs } = useIdentity();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "", requested_role: "student", program: "", notes: "" });

  const load = useCallback(async () => {
    const r = await base44.entities.JoinRequest.list("-created_date", 10);
    const list = r.items || r;
    setRequests(list);
    setForm((f) => ({ ...f, full_name: f.full_name || user?.full_name || "" }));
    setLoading(false);
  }, [user?.full_name]);

  useEffect(() => { if (user) load(); else setLoading(false); }, [user, load]);

  if (isLoadingAuth || loading) {
    return <div className="py-24 text-center text-muted-foreground">جارٍ التحميل...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-bold text-primary sm:text-3xl">طلب الانتساب</h1>
        <p className="mt-3 leading-loose text-muted-foreground">سجّلي الدخول أولًا ثم املئي نموذج الانتساب ليصلك قرار الإدارة.</p>
        <Button className="mt-6" onClick={() => navigateToLogin()}>تسجيل الدخول</Button>
      </div>
    );
  }

  const latest = requests[0];
  const pending = latest?.status === "pending";

  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.phone.trim()) return toast.error("الاسم ورقم الجوال مطلوبان");
    setSaving(true);
    try {
      await base44.entities.JoinRequest.create({
        ...form,
        email: user.email,
        status: "pending",
      });
      await load();
      toast.success("تم إرسال طلبك، وستصلك نتيجة المراجعة");
    } catch (err) {
      toast.error(err?.message || "تعذّر إرسال الطلب");
    }
    setSaving(false);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-5 sm:py-14">
      <h1 className="font-heading text-2xl font-bold text-primary sm:text-3xl">طلب الانتساب</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        مرحبًا {user.full_name || user.email}
        {user.member_role && <span className={`mr-2 rounded-full px-3 py-1 text-xs ${ROLE_BADGE[user.member_role] || "bg-secondary"}`}>{roleLabel(user.member_role)}</span>}
      </p>

      {pending && (
        <div className="mt-6 rounded-2xl border border-accent/30 bg-accent/10 p-5">
          <p className="font-medium">طلبك قيد المراجعة</p>
          <p className="mt-1 text-sm text-muted-foreground">أرسلته بتاريخ {new Date(latest.created_date).toLocaleDateString("ar-SA")} — العضوية المطلوبة: {roleLabel(latest.requested_role)}.</p>
        </div>
      )}

      {latest?.status === "approved" && (
        <div className="mt-6 rounded-2xl border border-accent/40 bg-accent/10 p-5">
          <p className="font-medium">تم قبول انتسابك</p>
          <p className="mt-1 text-sm text-muted-foreground">عضويتك: {roleLabel(latest.requested_role)} — سيتم ربطك ببرامجك من إدارة المعهد.</p>
          <Link to="/" className="mt-3 inline-block text-sm underline">العودة للرئيسية</Link>
        </div>
      )}

      {latest?.status === "rejected" && (
        <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
          <p className="font-medium">لم يُقبل الطلب السابق</p>
          {latest.review_notes && <p className="mt-1 text-sm text-muted-foreground">{latest.review_notes}</p>}
        </div>
      )}

      {!pending && (
        <form onSubmit={submit} className="mt-6 space-y-4 rounded-3xl border border-border bg-card p-5 sm:p-6">
          <div className="space-y-2"><Label>الاسم الكامل</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
          <div className="space-y-2"><Label>رقم الجوال</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="05xxxxxxxx" /></div>
          <div className="space-y-2">
            <Label>نوع العضوية المطلوب</Label>
            <Select value={form.requested_role} onValueChange={(v) => setForm({ ...form, requested_role: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {MEMBER_ROLES.filter((r) => r.value !== "director").map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>البرنامج المرغوب</Label>
            <Select value={form.program} onValueChange={(v) => setForm({ ...form, program: v })}>
              <SelectTrigger><SelectValue placeholder="اختاري برنامجًا (اختياري)" /></SelectTrigger>
              <SelectContent>
                {programs.map((p) => <SelectItem key={p.id || p.title} value={p.title}>{p.title}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label>ملاحظات</Label><Textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <Button type="submit" disabled={saving}>{saving ? "جارٍ الإرسال..." : "إرسال الطلب"}</Button>
        </form>
      )}
    </div>
  );
}