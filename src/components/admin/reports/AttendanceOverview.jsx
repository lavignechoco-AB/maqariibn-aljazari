import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const ATT = [
  { key: "present", label: "حاضرة", color: "hsl(var(--accent))" },
  { key: "absent", label: "غائبة", color: "hsl(var(--destructive))" },
  { key: "late", label: "متأخرة", color: "hsl(var(--chart-4))" },
  { key: "excused", label: "بعذر", color: "hsl(var(--chart-5))" },
];

const ENR = [
  { key: "approved", label: "مقبولة", color: "hsl(var(--accent))" },
  { key: "pending", label: "قيد المراجعة", color: "hsl(var(--chart-4))" },
  { key: "rejected", label: "مرفوضة", color: "hsl(var(--destructive))" },
];

export default function AttendanceOverview({ attendance, enrollments }) {
  const attData = ATT.map((a) => ({ name: a.label, value: attendance[a.key] || 0, color: a.color })).filter((d) => d.value > 0);
  const total = attData.reduce((s, d) => s + d.value, 0);
  const enrTotal = ENR.reduce((s, e) => s + (enrollments[e.key] || 0), 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h3 className="font-heading text-base font-bold text-primary">سجل الحضور العام</h3>
        {total === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">لا توجد سجلات حضور بعد.</p>
        ) : (
          <div className="mt-2 grid items-center gap-3 sm:grid-cols-2">
            <div className="relative h-44" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={attData} dataKey="value" nameKey="name" innerRadius="60%" outerRadius="90%" paddingAngle={3} stroke="none">
                    {attData.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => [`${v} سجل`, ""]} contentStyle={{ direction: "rtl", fontFamily: "inherit", borderRadius: 8, borderColor: "hsl(var(--border))" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-heading text-2xl font-bold text-primary">{total}</span>
                <span className="text-[11px] text-muted-foreground">سجل</span>
              </div>
            </div>
            <ul className="space-y-2 text-sm">
              {ATT.map((a) => (
                <li key={a.key} className="flex items-center justify-between gap-2 rounded-lg bg-secondary/40 px-2.5 py-1.5">
                  <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: a.color }} />{a.label}</span>
                  <span className="font-bold text-primary">{attendance[a.key] || 0}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h3 className="font-heading text-base font-bold text-primary">حالة التسجيلات</h3>
        {enrTotal === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">لا توجد تسجيلات بعد.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {ENR.map((e) => {
              const value = enrollments[e.key] || 0;
              const pct = Math.round((value / enrTotal) * 100);
              return (
                <li key={e.key}>
                  <div className="flex items-center justify-between text-sm">
                    <span>{e.label}</span>
                    <span className="font-bold text-primary">{value} <span className="text-xs font-normal text-muted-foreground">({pct}%)</span></span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: e.color }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}