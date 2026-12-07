import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ClipboardList, Link2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteCourse, listAdminCourses, listAdminEnrollments } from "@/lib/server-fns";
import { listAllEvaluations } from "@/lib/evaluation-fns";
import CourseDialog from "@/components/admin/CourseDialog";
import CourseEvaluationsDialog from "@/components/admin/CourseEvaluationsDialog";
import EnrollmentsReview from "@/components/admin/EnrollmentsReview";

export default function CoursesPanel({ members, programs }) {
  const fetchCourses = useServerFn(listAdminCourses);
  const fetchEnrollments = useServerFn(listAdminEnrollments);
  const remove = useServerFn(deleteCourse);
  const fetchEvaluations = useServerFn(listAllEvaluations);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [evalCourse, setEvalCourse] = useState(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    const [c, e, ev] = await Promise.all([fetchCourses(), fetchEnrollments(), fetchEvaluations()]);
    setCourses(c);
    setEnrollments(e);
    setEvaluations(ev);
  }, [fetchCourses, fetchEnrollments, fetchEvaluations]);

  useEffect(() => { load(); }, [load]);

  const del = async (c) => {
    if (!confirm(`حذف دورة «${c.title}» وكل تسجيلاتها؟`)) return;
    try {
      await remove({ data: { id: c.id } });
      toast.success("تم حذف الدورة");
      await load();
    } catch (e) {
      toast.error(e?.message || "تعذّر الحذف");
    }
  };

  const countFor = (id) => enrollments.filter((e) => e.course_id === id && e.status === "approved").length;
  const evalCountFor = (id) => evaluations.filter((e) => e.course_id === id).length;
  const copyEvaluationLink = async (c) => {
    const link = `${window.location.origin}/evaluation/${c.id}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("تم نسخ رابط التقييم");
    } catch {
      toast.error(link);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-bold text-primary">الدورات</h2>
          <Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="ml-1 h-4 w-4" />دورة جديدة</Button>
        </div>
        {courses.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">لا توجد دورات بعد.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {courses.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3 py-2">
                <div className="min-w-0">
                  <p className="font-medium">{c.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {[c.program, c.teacher_name, c.schedule].filter(Boolean).join(" • ")} — المسجّلات: {countFor(c.id)}{c.capacity ? `/${c.capacity}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${c.status === "open" ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground"}`}>{c.status === "open" ? "مفتوح" : "مغلق"}</span>
                  <Button size="icon" variant="ghost" className="text-primary hover:bg-primary/10" title="نسخ رابط التقييم" onClick={() => copyEvaluationLink(c)}><Link2 className="h-4 w-4" /></Button>
                  <Button size="sm" variant="ghost" className="h-8 gap-1 px-2 text-xs text-primary hover:bg-primary/10" title="تقييمات الدورة" onClick={() => setEvalCourse(c)}><ClipboardList className="h-4 w-4" />{evalCountFor(c.id)}</Button>
                  <Button size="icon" variant="ghost" className="text-accent hover:bg-accent/10" onClick={() => { setEditing(c); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => del(c)}><Trash2 className="h-4 w-4" /></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <EnrollmentsReview enrollments={enrollments} onChanged={load} />

      <CourseEvaluationsDialog
        open={!!evalCourse}
        onOpenChange={(o) => !o && setEvalCourse(null)}
        course={evalCourse}
        evaluations={evaluations.filter((e) => e.course_id === evalCourse?.id)}
      />

      <CourseDialog open={open} onOpenChange={setOpen} course={editing} members={members} programs={programs} onSaved={load} />
    </div>
  );
}