import { CalendarCheck } from "lucide-react";

export const ATTENDANCE_STATUS = {
  present: { label: "حاضرة", cls: "bg-accent/15 text-accent" },
  absent: { label: "غائبة", cls: "bg-destructive/10 text-destructive" },
  late: { label: "متأخرة", cls: "bg-yellow-100 text-yellow-800" },
  excused: { label: "بعذر", cls: "bg-muted text-muted-foreground" },
};

const fmt = (d) => (d || "").replaceAll("-", "/");

export default function AttendanceLog({ records, title = "سجل الحضور", showName = true }) {
  const counts = records.reduce((acc, r) => ({ ...acc, [r.status]: (acc[r.status] || 0) + 1 }), {});
  const sorted = [...records].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary"><CalendarCheck className="h-5 w-5 text-accent" />{title}</h2>
      {records.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">لا توجد سجلات حضور بعد.</p>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {Object.entries(ATTENDANCE_STATUS).map(([key, s]) => (
              <span key={key} className={`rounded-full px-2 py-0.5 ${s.cls}`}>{s.label}: {counts[key] || 0}</span>
            ))}
          </div>
          <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-1">
            {sorted.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary/50 px-3 py-1.5 text-sm">
                <span>{fmt(r.date)}{showName ? ` — ${r.student_name || ""}` : ""}{r.course_title && !showName ? ` — ${r.course_title}` : ""}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs ${ATTENDANCE_STATUS[r.status]?.cls || ""}`}>{ATTENDANCE_STATUS[r.status]?.label || r.status}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}