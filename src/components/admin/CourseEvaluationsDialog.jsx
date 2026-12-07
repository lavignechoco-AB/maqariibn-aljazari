import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const RATINGS = [
  { key: "content_rate", label: "المادة" },
  { key: "teacher_rate", label: "المعلمة" },
  { key: "organization_rate", label: "التنظيم" },
  { key: "benefit_rate", label: "الاستفادة" },
];

export default function CourseEvaluationsDialog({ open, onOpenChange, course, evaluations }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>تقييمات {course?.title || "الدورة"}</DialogTitle>
        </DialogHeader>
        {evaluations.length === 0 ? (
          <p className="text-sm text-muted-foreground">لم يصل أي تقييم لهذه الدورة بعد.</p>
        ) : (
          <ul className="space-y-2">
            {evaluations.map((e) => (
              <li key={e.id} className="rounded-xl bg-secondary/50 px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{e.student_name || "طالبة"}</p>
                  <p className="text-[11px] text-muted-foreground">{e.submitted_date || ""}</p>
                </div>
                <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                  {RATINGS.map((r) => (
                    <span key={r.key} className="rounded-full bg-card px-2 py-0.5">
                      {r.label}: {e[r.key] || 5}/5
                    </span>
                  ))}
                </div>
                {e.notes && <p className="mt-1 text-xs text-muted-foreground">{e.notes}</p>}
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  );
}