import { useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MEMBER_ROLES, roleLabel } from "@/lib/roles";
import { reviewJoinRequest } from "@/lib/server-fns";

const STATUS = {
  pending: { label: "قيد المراجعة", cls: "bg-accent/15 text-accent" },
  approved: { label: "مقبول", cls: "bg-accent text-accent-foreground" },
  rejected: { label: "مرفوض", cls: "bg-destructive/10 text-destructive" },
};

export default function RequestsPanel({ requests, onChanged }) {
  const review = useServerFn(reviewJoinRequest);
  const [roles, setRoles] = useState({});
  const [busy, setBusy] = useState(null);

  const act = async (req, action) => {
    setBusy(req.id);
    try {
      await review({ data: { id: req.id, action, member_role: roles[req.id] || req.requested_role } });
      await onChanged();
      toast.success(action === "approve" ? "تم قبول الطلب وتحديد العضوية" : "تم رفض الطلب");
    } catch (e) {
      toast.error(e?.message || "تعذّر تنفيذ الطلب");
    }
    setBusy(null);
  };

  if (!requests.length) return <p className="text-muted-foreground">لا توجد طلبات انتساب حتى الآن.</p>;

  return (
    <div className="space-y-3">
      {requests.map((r) => {
        const st = STATUS[r.status] || STATUS.pending;
        return (
          <div key={r.id} className="rounded-2xl border border-border bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">{r.full_name}</p>
                <p className="text-xs text-muted-foreground">{r.email} {r.phone ? `• ${r.phone}` : ""}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs ${st.cls}`}>{st.label}</span>
            </div>
            <p className="mt-2 text-sm">العضوية المطلوبة: {roleLabel(r.requested_role)}{r.program ? ` — ${r.program}` : ""}</p>
            {r.notes && <p className="mt-1 text-sm text-muted-foreground">{r.notes}</p>}
            {r.status === "pending" && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Select value={roles[r.id] || r.requested_role} onValueChange={(v) => setRoles({ ...roles, [r.id]: v })}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MEMBER_ROLES.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button size="sm" disabled={busy === r.id} onClick={() => act(r, "approve")}><Check className="ml-1 h-4 w-4" />قبول</Button>
                <Button size="sm" variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10" disabled={busy === r.id} onClick={() => act(r, "reject")}><X className="ml-1 h-4 w-4" />رفض</Button>
              </div>
            )}
            {r.review_notes && <p className="mt-2 text-xs text-muted-foreground">ملاحظات: {r.review_notes}</p>}
          </div>
        );
      })}
    </div>
  );
}