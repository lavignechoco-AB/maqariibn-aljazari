import { Link } from "@tanstack/react-router";
import { ClipboardList, Video } from "lucide-react";

const STATUS = {
  pending: { label: "بانتظار الموافقة", cls: "bg-muted text-muted-foreground" },
  approved: { label: "مقبول", cls: "bg-accent text-accent-foreground" },
  rejected: { label: "مرفوض", cls: "bg-destructive/10 text-destructive" },
};

export default function MyEnrollments({ enrollments }) {
  if (!enrollments.length) return null;
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-heading text-lg font-bold text-primary">تسجيلاتي</h2>
      <ul className="mt-3 space-y-2">
        {enrollments.map((e) => {
          const st = STATUS[e.status] || STATUS.pending;
          return (
            <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3 py-2">
              <div>
                <p className="font-medium">{e.course_title}</p>
                <p className="text-xs text-muted-foreground">{[e.teacher_name, e.schedule].filter(Boolean).join(" • ")}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs ${st.cls}`}>{st.label}</span>
                {e.status === "approved" && (
                  <Link
                    to="/evaluation/$courseId"
                    params={{ courseId: e.course_id }}
                    className="inline-flex items-center gap-1 rounded-lg border border-primary/30 px-3 py-1.5 text-xs text-primary"
                  >
                    <ClipboardList className="h-3.5 w-3.5" />
                    {e.evaluated ? "تم التقييم" : "تقييم الدورة"}
                  </Link>
                )}
                {e.zoom_link && (
                  <a href={e.zoom_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-xs text-primary-foreground">
                    <Video className="h-3.5 w-3.5" />دخول القاعة
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}