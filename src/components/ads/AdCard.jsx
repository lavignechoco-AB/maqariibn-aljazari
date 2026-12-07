import { Eye, Pencil, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { AD_CATEGORY_LABEL, AD_STATUS } from "@/lib/adStatus";

export default function AdCard({ ad, isAdmin, onPreview, onEdit, onSubmit, onDelete }) {
  const status = AD_STATUS[ad.status] || AD_STATUS.draft;
  const editable = ["draft", "rejected"].includes(ad.status);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex gap-3">
        {ad.image_url ? (
          <Image src={ad.image_url} alt={ad.title} className="h-20 w-28 shrink-0 rounded-lg object-cover" />
        ) : (
          <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-lg bg-secondary text-[11px] text-muted-foreground">
            بلا صورة
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] ${status.cls}`}>{status.label}</span>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] text-secondary-foreground">
              {AD_CATEGORY_LABEL[ad.category] || ""}
            </span>
          </div>
          <p className="mt-1.5 truncate font-heading text-base font-bold text-foreground">{ad.title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {ad.teacher_name || "بلا معلمة"}
            {ad.start_date ? ` • تبدأ ${ad.start_date}` : ""}
            {ad.created_by_name ? ` • ${ad.created_by_name}` : ""}
          </p>
          {ad.status === "rejected" && ad.rejection_reason && (
            <p className="mt-1 text-xs text-destructive">سبب الرفض: {ad.rejection_reason}</p>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => onPreview(ad)}>
          <Eye className="ml-1 h-4 w-4" />معاينة
        </Button>
        {editable && (
          <Button size="sm" variant="outline" onClick={() => onEdit(ad)}>
            <Pencil className="ml-1 h-4 w-4" />تعديل
          </Button>
        )}
        {editable && (
          <Button size="sm" onClick={() => onSubmit(ad)}>
            <Send className="ml-1 h-4 w-4" />إرسال للاعتماد
          </Button>
        )}
        {isAdmin && (
          <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => onDelete(ad)}>
            <Trash2 className="ml-1 h-4 w-4" />حذف
          </Button>
        )}
      </div>
    </div>
  );
}