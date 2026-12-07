import { CalendarCheck, GraduationCap } from "lucide-react";

export default function CoursesMonitor({ courses, onOpenAttendance }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary">
        <GraduationCap className="h-5 w-5" />الدورات
      </h2>
      {courses.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">لا توجد دورات مسجّلة حتى الآن.</p>
      ) : (
        <div className="mt-2 divide-y divide-border">
          {courses.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-medium text-foreground">{c.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {c.teacher_name || "لم تُحدَّد المعلمة"}
                  {c.schedule ? ` • ${c.schedule}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground">معتمدة: {c.approved}</span>
                {c.pending > 0 && (
                  <span className="rounded-full bg-chart-4/15 px-2.5 py-1 text-chart-4">بانتظار الاعتماد: {c.pending}</span>
                )}
                <span
                  className={`rounded-full px-2.5 py-1 ${
                    c.status === "open" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {c.status === "open" ? "التسجيل مفتوح" : "التسجيل مغلق"}
                </span>
                <button
                  onClick={() => onOpenAttendance(c)}
                  className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-3 py-1 font-medium text-accent hover:bg-accent/20"
                >
                  <CalendarCheck className="h-3.5 w-3.5" />الحضور
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}