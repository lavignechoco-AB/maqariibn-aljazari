import { Link } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { roleLabel } from "@/lib/roles";

const STATUS = {
  pending: { label: "طلبك قيد المراجعة", cls: "bg-accent/15 text-accent" },
  approved: { label: "انتسابك مقبول", cls: "bg-accent text-accent-foreground" },
  rejected: { label: "الطلب مرفوض", cls: "bg-destructive/10 text-destructive" },
};

export default function RequestStatus({ request }) {
  if (!request) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary"><ClipboardList className="h-5 w-5 text-accent" />انتسابي</h2>
        <p className="mt-2 text-sm text-muted-foreground">لا يوجد طلب انتساب بعد.</p>
        <Link to="/join" className="mt-3 inline-block text-sm font-medium text-primary underline underline-offset-4">تقديم طلب انتساب</Link>
      </div>
    );
  }
  const st = STATUS[request.status] || STATUS.pending;
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary"><ClipboardList className="h-5 w-5 text-accent" />انتسابي</h2>
        <span className={`rounded-full px-3 py-1 text-xs ${st.cls}`}>{st.label}</span>
      </div>
      <p className="mt-3 text-sm">العضوية: {roleLabel(request.requested_role)}{request.program ? ` — ${request.program}` : ""}</p>
      {request.review_notes && <p className="mt-1 text-sm text-muted-foreground">ملاحظات الإدارة: {request.review_notes}</p>}
      <Link to="/join" className="mt-3 inline-block text-sm text-muted-foreground underline underline-offset-4">تفاصيل الطلب</Link>
    </div>
  );
}