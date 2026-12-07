import { CalendarCheck } from "lucide-react";

const ITEMS = [
  { key: "present", label: "حاضرة", tone: "bg-accent/10 text-accent" },
  { key: "absent", label: "غائبة", tone: "bg-destructive/10 text-destructive" },
  { key: "late", label: "متأخرة", tone: "bg-chart-4/15 text-chart-4" },
  { key: "excused", label: "بعذر", tone: "bg-secondary text-muted-foreground" },
];

export default function AttendanceSummary({ attendance }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary">
        <CalendarCheck className="h-5 w-5" />ملخّص الحضور
      </h2>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ITEMS.map(({ key, label, tone }) => (
          <div key={key} className={`rounded-xl px-3 py-2 ${tone}`}>
            <p className="font-heading text-lg font-bold">{attendance[key]}</p>
            <p className="text-xs">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}