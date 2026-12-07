import { useEffect, useState } from "react";
import { CalendarDays, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Image } from "@/components/ui/image";
import { AD_CATEGORY_LABEL, AD_STATUS } from "@/lib/adStatus";

export default function AdPreviewDialog({ ad, open, onOpenChange, onAction, onEdit, onSubmit, busy, isAdmin }) {
  const [note, setNote] = useState("");
  const [rejecting, setRejecting] = useState(false);

  useEffect(() => {
    setNote("");
    setRejecting(false);
  }, [ad, open]);

  if (!ad) return null;
  const status = AD_STATUS[ad.status] || AD_STATUS.draft;
  const canReview = ["pending", "reviewing", "approved"].includes(ad.status);
  const editable = ["draft", "rejected"].includes(ad.status);

  const act = (action) => {
    if (action === "reject" && !note.trim()) {
      setRejecting(true);
      return;
    }
    onAction(ad, action, note.trim());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading">معاينة الإعلان</DialogTitle>
        </DialogHeader>

        <div className="overflow-hidden rounded-2xl border border-border">
          {ad.image_url ? (
            <Image src={ad.image_url} alt={ad.title} className="h-56 w-full object-cover" />
          ) : (
            <div className="flex h-40 items-center justify-center bg-secondary text-sm text-muted-foreground">لا توجد صورة للإعلان بعد</div>
          )}
          <div className="space-y-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] ${status.cls}`}>{status.label}</span>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px]">{AD_CATEGORY_LABEL[ad.category] || ""}</span>
              {ad.template_name && <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] text-primary">{ad.template_name}</span>}
            </div>
            <h2 className="font-heading text-xl font-bold text-primary">{ad.title}</h2>
            {ad.teacher_name && <p className="text-sm text-muted-foreground">المعلمة: {ad.teacher_name}</p>}
            {ad.description && <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/85">{ad.description}</p>}
            {ad.objectives && <p className="whitespace-pre-line text-sm text-foreground/75">الأهداف: {ad.objectives}</p>}

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              {ad.start_date && <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />من {ad.start_date}{ad.end_date ? ` إلى ${ad.end_date}` : ""}</span>}
              {(ad.study_days || ad.time) && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{[ad.study_days, ad.time].filter(Boolean).join(" — ")}</span>}
              {ad.seats ? <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />{ad.seats} مقعدًا</span> : null}
            </div>

            {ad.status === "rejected" && ad.rejection_reason && (
              <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">سبب الرفض: {ad.rejection_reason}</p>
            )}

            {(ad.reviews || []).length > 0 && (
              <div className="rounded-lg bg-secondary/50 p-3 text-xs">
                <p className="mb-1 font-medium">سجل المراجعات</p>
                <ul className="space-y-1 text-muted-foreground">
                  {ad.reviews.map((r, i) => (
                    <li key={i}>
                      {r.action} — {r.by_name} {r.note ? `: ${r.note}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {(canReview || editable || (isAdmin && ad.status === "published")) && (
          <div className="space-y-2">
            {rejecting && (
              <Textarea
                rows={2}
                placeholder="سبب الرفض (مطلوب)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            )}
            <div className="flex flex-wrap gap-2">
              {editable && <Button variant="outline" onClick={() => onEdit(ad)}>تعديل</Button>}
              {editable && <Button onClick={() => onSubmit(ad)} disabled={busy}>إرسال للاعتماد</Button>}
              {canReview && ad.status === "pending" && (
                <Button variant="outline" onClick={() => act("review")} disabled={busy}>بدء المراجعة</Button>
              )}
              {canReview && (
                <>
                  <Button onClick={() => act("publish")} disabled={busy}>اعتماد ونشر</Button>
                  <Button variant="outline" onClick={() => act("approve")} disabled={busy}>حفظ دون نشر</Button>
                  <Button variant="outline" onClick={() => act("return")} disabled={busy}>إعادة للتعديل</Button>
                  <Button variant="destructive" onClick={() => act("reject")} disabled={busy}>رفض الإعلان</Button>
                </>
              )}
              {isAdmin && ad.status === "published" && (
                <Button variant="outline" onClick={() => act("archive")} disabled={busy}>أرشفة وإنهاء</Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}