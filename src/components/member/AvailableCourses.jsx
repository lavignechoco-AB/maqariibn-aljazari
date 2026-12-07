import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CalendarDays, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestEnrollment } from "@/lib/server-fns";

export default function AvailableCourses({ courses, hasActive, onRequested }) {
  const request = useServerFn(requestEnrollment);
  const [busy, setBusy] = useState(null);
  const open = courses.filter((c) => c.status === "open");

  const ask = async (c) => {
    setBusy(c.id);
    try {
      await request({ data: { course_id: c.id } });
      toast.success("تم إرسال طلب التسجيل، بانتظار الموافقة");
      await onRequested();
    } catch (e) {
      toast.error(e?.message || "تعذّر إرسال الطلب");
    }
    setBusy(null);
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-heading text-lg font-bold text-primary">الدورات المتاحة</h2>
      {hasActive && <p className="mt-1 text-xs text-muted-foreground">لا يمكن التسجيل في أكثر من دورة نشطة في وقت واحد.</p>}
      {open.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">لا توجد دورات مفتوحة للتسجيل حاليًا.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {open.map((c) => {
            const full = c.capacity ? c.enrolled >= c.capacity : false;
            return (
              <li key={c.id} className="rounded-xl bg-secondary/50 px-3 py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{c.title}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {c.teacher_name && <span className="flex items-center gap-1"><User className="h-3.5 w-3.5 text-accent" />{c.teacher_name}</span>}
                      {c.schedule && <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5 text-primary" />{c.schedule}</span>}
                      {c.capacity ? <span>المقاعد: {c.enrolled}/{c.capacity}</span> : null}
                    </p>
                  </div>
                  <Button size="sm" disabled={busy === c.id || hasActive || full} onClick={() => ask(c)}>
                    {full ? "مكتمل" : hasActive ? "لديك تسجيل" : busy === c.id ? "جارٍ الإرسال..." : "طلب التسجيل"}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}