import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { reviewEnrollment } from "@/lib/server-fns";

export default function EnrollmentsReview({ enrollments, onChanged }) {
  const review = useServerFn(reviewEnrollment);
  const pending = enrollments.filter((e) => e.status === "pending");

  const act = async (e, action) => {
    try {
      await review({ data: { id: e.id, action } });
      toast.success(action === "approve" ? "تم قبول الطالبة" : "تم رفض الطلب");
      await onChanged();
    } catch (err) {
      toast.error(err?.message || "تعذّر التنفيذ");
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-heading text-lg font-bold text-primary">طلبات التسجيل {pending.length ? `(${pending.length})` : ""}</h2>
      {pending.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">لا توجد طلبات تسجيل جديدة.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {pending.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3 py-2 text-sm">
              <span><strong>{e.student_name || e.student_email}</strong> — {e.course_title}</span>
              <span className="flex gap-2">
                <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => act(e, "approve")}><Check className="ml-1 h-4 w-4" />قبول</Button>
                <Button size="sm" variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10" onClick={() => act(e, "reject")}><X className="ml-1 h-4 w-4" />رفض</Button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}