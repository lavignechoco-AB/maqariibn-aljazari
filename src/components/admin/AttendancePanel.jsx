import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { listAdminCourses, listCourseAttendance } from "@/lib/server-fns";
import AttendanceLog, { ATTENDANCE_STATUS } from "@/components/member/AttendanceLog";

export default function AttendancePanel() {
  const fetchCourses = useServerFn(listAdminCourses);
  const fetchAttendance = useServerFn(listCourseAttendance);
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [data, setData] = useState({ students: [], records: [] });

  useEffect(() => {
    fetchCourses().then((c) => {
      setCourses(c);
      if (c[0]) setCourseId(c[0].id);
    });
  }, [fetchCourses]);

  const load = useCallback(async () => {
    if (!courseId) return;
    setData(await fetchAttendance({ data: { course_id: courseId } }));
  }, [courseId, fetchAttendance]);

  useEffect(() => { load(); }, [load]);

  const summary = data.students.map((s) => {
    const rs = data.records.filter((r) => r.student_id === s.student_id);
    const of = (st) => rs.filter((r) => r.status === st).length;
    return { ...s, total: rs.length, present: of("present"), absent: of("absent"), late: of("late"), excused: of("excused") };
  });

  if (!courses.length) {
    return <p className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">لا توجد دورات بعد.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-heading text-lg font-bold text-primary">سجل الحضور والغياب</h2>
        <div className="mt-3 space-y-2 sm:max-w-xs">
          <Label>الدورة</Label>
          <Select value={courseId} onValueChange={setCourseId}>
            <SelectTrigger><SelectValue placeholder="اختاري الدورة" /></SelectTrigger>
            <SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        {summary.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">لا توجد طالبات مقبولات في هذه الدورة.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {summary.map((s) => (
              <li key={s.student_id} className="rounded-xl bg-secondary/50 px-3 py-2 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{s.student_name}</span>
                  <span className="flex flex-wrap gap-1.5 text-xs">
                    {Object.entries(ATTENDANCE_STATUS).map(([key, st]) => (
                      <span key={key} className={`rounded-full px-2 py-0.5 ${st.cls}`}>{st.label}: {s[key]}</span>
                    ))}
                    <span className="rounded-full bg-card px-2 py-0.5 text-muted-foreground">الحلقات: {s.total}</span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AttendanceLog records={data.records} title="تفاصيل السجل" />
    </div>
  );
}