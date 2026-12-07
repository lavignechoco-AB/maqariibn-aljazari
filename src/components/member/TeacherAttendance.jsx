import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { listCourseAttendance, saveAttendance } from "@/lib/server-fns";
import AttendanceLog from "@/components/member/AttendanceLog";

const OPTIONS = [
  { value: "present", label: "حاضرة", cls: "bg-accent text-accent-foreground" },
  { value: "absent", label: "غائبة", cls: "bg-destructive text-destructive-foreground" },
  { value: "late", label: "متأخرة", cls: "bg-yellow-500 text-white" },
  { value: "excused", label: "بعذر", cls: "bg-muted-foreground text-background" },
];

export default function TeacherAttendance({ courses }) {
  const fetchAttendance = useServerFn(listCourseAttendance);
  const save = useServerFn(saveAttendance);
  const [courseId, setCourseId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [marks, setMarks] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!courseId && courses[0]) setCourseId(courses[0].id);
  }, [courses, courseId]);

  const load = useCallback(async () => {
    if (!courseId) return;
    const res = await fetchAttendance({ data: { course_id: courseId } });
    setStudents(res.students);
    setRecords(res.records);
  }, [courseId, fetchAttendance]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const day = records.filter((r) => r.date === date);
    const next = {};
    students.forEach((s) => { next[s.student_id] = day.find((r) => r.student_id === s.student_id)?.status || "present"; });
    setMarks(next);
  }, [records, students, date]);

  const submit = async () => {
    setSaving(true);
    try {
      await save({
        data: {
          course_id: courseId,
          date,
          entries: students.map((s) => ({ student_id: s.student_id, student_name: s.student_name, status: marks[s.student_id] || "present" })),
        },
      });
      toast.success("تم حفظ الحضور");
      await load();
    } catch (e) {
      toast.error(e?.message || "تعذّر الحفظ");
    }
    setSaving(false);
  };

  if (!courses.length) return null;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-heading text-lg font-bold text-primary">تسجيل الحضور</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>الدورة</Label>
            <Select value={courseId} onValueChange={setCourseId}>
              <SelectTrigger><SelectValue placeholder="اختاري الدورة" /></SelectTrigger>
              <SelectContent>{courses.map((c) => <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label>التاريخ</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        </div>

        {students.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">لا توجد طالبات مقبولات في هذه الدورة بعد.</p>
        ) : (
          <>
            <ul className="mt-4 space-y-2">
              {students.map((s) => (
                <li key={s.student_id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3 py-2">
                  <span className="text-sm font-medium">{s.student_name}</span>
                  <span className="flex flex-wrap gap-1">
                    {OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => setMarks((m) => ({ ...m, [s.student_id]: o.value }))}
                        className={`rounded-lg px-2.5 py-1 text-xs transition-colors ${marks[s.student_id] === o.value ? o.cls : "bg-card text-muted-foreground hover:bg-muted"}`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <Button className="mt-4" size="sm" onClick={submit} disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ الحضور"}</Button>
          </>
        )}
      </div>

      <AttendanceLog records={records.filter((r) => r.course_id === courseId)} title="سجل حضور الدورة" />
    </div>
  );
}