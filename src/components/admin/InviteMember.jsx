import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MEMBER_ROLES } from "@/lib/roles";
import { base44 } from "@/api/base44Client";
import { listMembers, setMemberRole } from "@/lib/server-fns";

export default function InviteMember({ onChanged }) {
  const fetchMembers = useServerFn(listMembers);
  const assign = useServerFn(setMemberRole);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [sending, setSending] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    const mail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return toast.error("اكتبي بريدًا إلكترونيًا صحيحًا");

    setSending(true);
    try {
      const users = await fetchMembers();
      if (users.some((u) => (u.email || "").toLowerCase() === mail)) {
        toast.error("هذا البريد مسجّل بالفعل");
      } else {
        await base44.users.inviteUser(mail, role === "director" ? "admin" : "user");
        try {
          const after = await fetchMembers();
          const match = after.find((u) => (u.email || "").toLowerCase() === mail);
          if (match) await assign({ data: { user_id: match.id, member_role: role } });
        } catch {
          /* العضوية تُحدَّد من القائمة بعد قبول الدعوة */
        }
        toast.success(`أُرسلت الدعوة إلى ${mail}`);
        setEmail("");
        await onChanged?.();
      }
    } catch (err) {
      toast.error(err?.message || "تعذّر إرسال الدعوة");
    }
    setSending(false);
  };

  return (
    <form onSubmit={send} className="rounded-2xl border border-border bg-card p-4">
      <p className="flex items-center gap-2 font-heading font-bold text-primary">
        <UserPlus className="h-4 w-4 text-accent" />دعوة عضوة جديدة
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
        <div className="space-y-2">
          <Label htmlFor="invite-email">البريد الإلكتروني</Label>
          <Input id="invite-email" type="email" dir="ltr" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>نوع العضوية</Label>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              {MEMBER_ROLES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" disabled={sending}>{sending ? "جارٍ الإرسال..." : "إرسال الدعوة"}</Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        تُمنح المديرة صلاحية إدارة الموقع تلقائيًا. إن لم تظهر العضوية في القائمة فورًا، حدّديها بعد قبول الدعوة.
      </p>
    </form>
  );
}