import { Users, Video } from "lucide-react";

export default function TeacherCourses({ courses }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="font-heading text-lg font-bold text-primary">دوراتي</h2>
      {courses.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">لم تُسنَد إليكِ دورات بعد.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {courses.map((c) => (
            <li key={c.id} className="rounded-xl bg-secondary/50 px-3 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{c.title}</p>
                <span className="flex items-center gap-1 text-xs text-muted-foreground"><Users className="h-3.5 w-3.5 text-primary" />{c.students.length} طالبة</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{[c.schedule, c.start_date].filter(Boolean).join(" • ")}</span>
                {c.zoom_link && (
                  <a href={c.zoom_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-primary px-2 py-0.5 text-primary-foreground">
                    <Video className="h-3 w-3" />القاعة
                  </a>
                )}
              </div>
              {c.students.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {c.students.map((s) => (
                    <span key={s.id} className={`rounded-full px-2 py-0.5 text-xs ${s.status === "approved" ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`}>{s.student_name || s.student_email}</span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}