export default function CourseAttendanceTable({ courses }) {
  if (!courses.length) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h3 className="font-heading text-base font-bold text-primary">حضور الدورات</h3>
        <p className="mt-3 text-sm text-muted-foreground">لا توجد سجلات حضور مرتبطة بدورات بعد.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="border-b border-border bg-secondary/40 px-5 py-3">
        <h3 className="font-heading text-base font-bold text-primary">حضور الدورات</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-secondary/20 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2 text-right font-medium">الدورة</th>
              <th className="px-3 py-2 text-center font-medium">حاضرة</th>
              <th className="px-3 py-2 text-center font-medium">غائبة</th>
              <th className="px-3 py-2 text-center font-medium">متأخرة</th>
              <th className="px-3 py-2 text-center font-medium">بعذر</th>
              <th className="px-4 py-2 text-center font-medium">نسبة الحضور</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => {
              const total = c.present + c.absent + c.late + c.excused;
              const rate = total ? Math.round(((c.present + c.late) / total) * 100) : 0;
              return (
                <tr key={c.id} className="border-t border-border/60">
                  <td className="px-4 py-2">
                    <p className="font-medium">{c.title}</p>
                    {c.teacher_name && <p className="text-xs text-muted-foreground">{c.teacher_name}</p>}
                  </td>
                  <td className="px-3 py-2 text-center font-bold text-accent">{c.present}</td>
                  <td className="px-3 py-2 text-center font-bold text-destructive">{c.absent}</td>
                  <td className="px-3 py-2 text-center font-bold text-chart-4">{c.late}</td>
                  <td className="px-3 py-2 text-center text-muted-foreground">{c.excused}</td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${rate}%` }} />
                      </div>
                      <span className="w-9 text-xs font-bold text-primary">{rate}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}