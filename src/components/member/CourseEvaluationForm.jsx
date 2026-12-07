import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { CheckCircle2, ClipboardList, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getCourseEvaluation, submitCourseEvaluation } from "@/lib/evaluation-fns";

const RATINGS = [
  { key: "content_rate", label: "جودة المادة العلمية والمقرر" },
  { key: "teacher_rate", label: "أداء المعلمة وطريقة الشرح" },
  { key: "organization_rate", label: "تنظيم الدورة والمواعيد" },
  { key: "benefit_rate", label: "مدى استفادتك من الدورة" },
];

const DEFAULT_RATES = { content_rate: 5, teacher_rate: 5, organization_rate: 5, benefit_rate: 5 };

function RatingRow({ label, value, onChange }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3 py-2">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-pressed={value === n}
            className={`h-8 w-8 rounded-lg text-xs font-bold transition-colors ${
              n <= value ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-muted"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function CourseEvaluationForm({ courseId }) {
  const fetchForm = useServerFn(getCourseEvaluation);
  const submit = useServerFn(submitCourseEvaluation);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [rates, setRates] = useState(DEFAULT_RATES);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchForm({ data: { course_id: courseId } })
      .then((res) => {
        if (cancelled) return;
        setData(res);
        if (res?.evaluation) {
          setRates({
            content_rate: res.evaluation.content_rate || 5,
            teacher_rate: res.evaluation.teacher_rate || 5,
            organization_rate: res.evaluation.organization_rate || 5,
            benefit_rate: res.evaluation.benefit_rate || 5,
          });
          setNotes(res.evaluation.notes || "");
        }
      })
      .catch((e) => !cancelled && setError(e?.message || "تعذّر تحميل نموذج التقييم"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [courseId, fetchForm]);

  const send = async () => {
    setSaving(true);
    try {
      await submit({ data: { course_id: courseId, ...rates, notes } });
      toast.success("تم إرسال تقييمك، جزاك الله خيرًا");
      setData((d) => (d ? { ...d, evaluation: { ...rates, notes } } : d));
    } catch (e) {
      toast.error(e?.message || "تعذّر إرسال التقييم");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-muted-foreground">
        <Loader2 className="ml-2 h-5 w-5 animate-spin" />جارٍ التحميل…
      </div>
    );
  }

  if (error) {
    return <div className="mx-auto max-w-2xl px-4 py-10 text-center text-sm text-destructive">{error}</div>;
  }

  const done = Boolean(data?.evaluation);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-2xl border border-border bg-card p-5">
        <h1 className="flex items-center gap-2 font-heading text-lg font-bold text-primary">
          <ClipboardList className="h-5 w-5 text-accent" />تقييم الدورة
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {data?.course?.title}
          {data?.course?.teacher_name ? ` • ${data.course.teacher_name}` : ""}
        </p>

        {!data?.enrolled ? (
          <p className="mt-4 rounded-xl bg-muted px-3 py-3 text-sm text-muted-foreground">
            التقييم متاح للمسجّلات المقبولات في هذه الدورة فقط.
          </p>
        ) : done ? (
          <div className="mt-4 space-y-3">
            <p className="flex items-center gap-2 rounded-xl bg-accent/10 px-3 py-3 text-sm text-accent">
              <CheckCircle2 className="h-4 w-4" />تم استلام تقييمك لهذه الدورة، شكرًا لك.
            </p>
            <div className="space-y-2">
              {RATINGS.map((r) => (
                <div key={r.key} className="flex items-center justify-between rounded-xl bg-secondary/50 px-3 py-2 text-sm">
                  <span>{r.label}</span>
                  <span className="font-bold text-primary">{data.evaluation[r.key] || 5} / 5</span>
                </div>
              ))}
            </div>
            {data.evaluation.notes && (
              <p className="rounded-xl bg-secondary/50 px-3 py-2 text-sm text-muted-foreground">{data.evaluation.notes}</p>
            )}
            <Button asChild variant="outline" size="sm">
              <Link to="/dashboard">العودة إلى لوحتي</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <p className="text-xs text-muted-foreground">قيّمي كل بند من ٥، ويُصدر المعهد شهادتك بعد استلام التقييم.</p>
            {RATINGS.map((r) => (
              <RatingRow
                key={r.key}
                label={r.label}
                value={rates[r.key]}
                onChange={(v) => setRates((s) => ({ ...s, [r.key]: v }))}
              />
            ))}
            <div className="space-y-2">
              <Label htmlFor="eval-notes">ملاحظات واقتراحات</Label>
              <Textarea
                id="eval-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ما الذي أعجبك؟ وما الذي تقترحين تحسينه؟"
              />
            </div>
            <Button onClick={send} disabled={saving} className="w-full">
              {saving ? <Loader2 className="ml-1 h-4 w-4 animate-spin" /> : null}إرسال التقييم
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}