import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, HeartHandshake, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { reviewVolunteer } from "@/lib/server-fns";
import FileList from "@/components/volunteer/FileList";

const AREAS = {
  teaching: "تعليم القرآن",
  admin: "إدارة وتنظيم",
  media: "إعلام وتواصل",
  design: "تصميم",
  tech: "تقنية",
  other: "أخرى",
};

const STATUS = {
  pending: { label: "قيد المراجعة", cls: "bg-chart-4/15 text-chart-4" },
  approved: { label: "مقبول", cls: "bg-accent/15 text-accent" },
  rejected: { label: "مرفوض", cls: "bg-destructive/10 text-destructive" },
};

export default function VolunteerPanel() {
  const reviewFn = useServerFn(reviewVolunteer);
  const [rows, setRows] = useState([]);

  const load = useCallback(async () => {
    const list = await base44.entities.VolunteerRequest.list("-created_date", 200);
    setRows(list.items || list);
  }, []);
  useEffect(() => { load(); }, [load]);

  const review = async (id, status) => {
    try {
      await reviewFn({ data: { id, action: status === "approved" ? "approve" : "reject" } });
      toast.success(status === "approved" ? "تم قبول الطلب" : "تم رفض الطلب");
      await load();
    } catch (e) {
      toast.error(e?.message || "تعذّر تحديث الطلب");
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary"><HeartHandshake className="h-5 w-5 text-accent" />طلبات التطوع</h2>
      <p className="mt-1 text-xs text-muted-foreground">المقارئ الإلكترونية نسائية فقط، وباب التطوع مفتوح للنساء.</p>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">لا توجد طلبات تطوع بعد.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-xl border border-border/70 bg-secondary/30 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{r.full_name}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground" dir="ltr">{r.email}{r.phone ? ` • ${r.phone}` : ""}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs ${STATUS[r.status]?.cls || "bg-secondary"}`}>{STATUS[r.status]?.label || r.status}</span>
              </div>
              <p className="mt-2 text-sm"><span className="text-muted-foreground">المجال: </span>{AREAS[r.area] || r.area}</p>
              {r.availability && <p className="mt-1 text-sm"><span className="text-muted-foreground">الأوقات: </span>{r.availability}</p>}
              {r.experience && <p className="mt-1 text-sm leading-relaxed text-foreground/80">{r.experience}</p>}
              {!!(r.attachments || []).length && (
                <div className="mt-2">
                  <p className="mb-1 text-xs text-muted-foreground">المرفقات ({r.attachments.length})</p>
                  <FileList files={r.attachments} />
                </div>
              )}
              {r.status === "pending" && (
                <div className="mt-3 flex gap-2">
                  <Button size="sm" className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => review(r.id, "approved")}><Check className="ml-1 h-4 w-4" />قبول</Button>
                  <Button size="sm" variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10" onClick={() => review(r.id, "rejected")}><X className="ml-1 h-4 w-4" />رفض</Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}