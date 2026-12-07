import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getSupervisorCourseAttendance } from "@/lib/supervisor-fns";

const STATUS = {
  present: { label: "حاضرة", short: "ح", cls: "bg-accent/15 text-accent" },
  absent: { label: "غائبة", short: "غ", cls: "bg-destructive/10 text-destructive" },
  late: { label: "متأخرة", short: "ت", cls: "bg-chart-4/15 text-chart-4" },
  excused: { label: "بعذر", short: "ع", cls: "bg-secondary text-muted-foreground" },
};

const shortDate = (d) => (d || "").slice(5).replace("-", "/");

export default function CourseAttendanceDialog({ course, open, onOpenChange }) {
  const fetchAttendance = useServerFn(getSupervisorCourseAttendance);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !course) return;
    setLoading(true);
    setData(null);
    fetchAttendance({ data: { course_id: course.id } })
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [open, course, fetchAttendance]);

  const dates = [...new Set((data?.records || []).map((r) => r.date))].sort();
  const cell = (studentId, date) => (data?.records || []).find((r) => r.student_id === studentId && r.date === date);
  const attended = (studentId) =>
    (data?.records || []).filter((r) => r.student_id === studentId && (r.status === "present" || r.status === "late")).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-heading">حضور: {course?.title}</DialogTitle>
        </DialogHeader>

        {loading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">جارٍ التحميل...</p>
        ) : !data ? (
          <p className="py-6 text-center text-sm text-muted-foreground">تعذّر تحميل الحضور.</p>
        ) : dates.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">لم يُسجَّل حضور لهذه الدورة بعد.</p>
        ) : (
          <>
            <div className="flex flex-wrap gap-2 text-xs">
              {Object.entries(STATUS).map(([key, s]) => (
                <span key={key} className={`rounded-full px-2.5 py-1 ${s.cls}`}>
                  {s.label} ({data.records.filter((r) => r.status === key).length})
                </span>
              ))}
            </div>

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="min-w-full text-xs">
                <thead className="bg-secondary/60">
                  <tr>
                    <th className="sticky right-0 bg-secondary/60 px-3 py-2 text-right font-medium">الطالبة</th>
                    {dates.map((d) => (
                      <th key={d} className="px-2 py-2 text-center font-medium" dir="ltr">{shortDate(d)}</th>
                    ))}
                    <th className="px-2 py-2 text-center font-medium">الحضور</th>
                  </tr>
                </thead>
                <tbody>
                  {data.students.length === 0 && (
                    <tr><td colSpan={dates.length + 2} className="px-3 py-4 text-center text-muted-foreground">لا توجد طالبات معتمدات في الدورة.</td></tr>
                  )}
                  {data.students.map((s) => (
                    <tr key={s.student_id} className="border-t border-border">
                      <td className="sticky right-0 bg-card px-3 py-2 text-right">{s.student_name || "—"}</td>
                      {dates.map((d) => {
                        const r = cell(s.student_id, d);
                        return (
                          <td key={d} className="px-2 py-2 text-center">
                            {r ? (
                              <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${STATUS[r.status]?.cls || ""}`}>
                                {STATUS[r.status]?.short || "—"}
                              </span>
                            ) : (
                              <span className="text-muted-foreground/50">·</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="px-2 py-2 text-center font-medium" dir="ltr">{attended(s.student_id)}/{dates.length}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-muted-foreground">ح: حاضرة · غ: غائبة · ت: متأخرة · ع: بعذر</p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}