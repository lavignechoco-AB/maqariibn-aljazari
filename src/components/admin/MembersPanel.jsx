import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MEMBER_ROLES, roleLabel } from "@/lib/roles";
import { setMemberRole } from "@/lib/server-fns";
import InviteMember from "@/components/admin/InviteMember";

export default function MembersPanel({ members, onChanged }) {
  const update = useServerFn(setMemberRole);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(null);

  const change = async (member, role) => {
    setBusy(member.id);
    try {
      await update({ data: { user_id: member.id, member_role: role } });
      await onChanged();
      toast.success("تم تحديث العضوية");
    } catch (e) {
      toast.error(e?.message || "تعذّر التحديث");
    }
    setBusy(null);
  };

  const list = members.filter((m) => !q || `${m.full_name} ${m.email}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-3">
      <InviteMember onChanged={onChanged} />
      <Input placeholder="ابحثي بالاسم أو البريد" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
      {!list.length && <p className="text-muted-foreground">لا يوجد أعضاء مطابقون.</p>}
      {list.map((m) => (
        <div key={m.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{m.full_name || "بدون اسم"}</p>
            <p className="truncate text-xs text-muted-foreground">{m.email}{m.role === "admin" ? " • مسؤولة النظام" : ""}</p>
          </div>
          <Select value={m.member_role || ""} onValueChange={(v) => change(m, v)} disabled={busy === m.id}>
            <SelectTrigger className="w-36"><SelectValue placeholder={roleLabel(null)} /></SelectTrigger>
            <SelectContent>
              {MEMBER_ROLES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      ))}
    </div>
  );
}