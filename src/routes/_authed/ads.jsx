import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LayoutGrid, Plus, Settings2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AD_FILTERS } from "@/lib/adStatus";
import { deleteAd, listAds, listTemplates, reviewAd, submitAd } from "@/lib/ads-fns";
import AdCard from "@/components/ads/AdCard";
import AdFormDialog from "@/components/ads/AdFormDialog";
import AdPreviewDialog from "@/components/ads/AdPreviewDialog";
import AdTemplatesDialog from "@/components/ads/AdTemplatesDialog";
import CanvaNotice from "@/components/ads/CanvaNotice";

export const Route = createFileRoute("/_authed/ads")({
  head: () => ({ meta: [{ title: "إدارة إعلانات القسم" }] }),
  component: AdsPage,
});

const ACTION_TOAST = {
  review: "بدأت المراجعة",
  approve: "تم اعتماد الإعلان دون نشر",
  publish: "تم الاعتماد والنشر وربط الدورة",
  reject: "تم رفض الإعلان",
  return: "أُعيد الإعلان للتعديل",
};

function AdsPage() {
  const fetchAds = useServerFn(listAds);
  const fetchTemplates = useServerFn(listTemplates);
  const submit = useServerFn(submitAd);
  const review = useServerFn(reviewAd);
  const remove = useServerFn(deleteAd);

  const [ads, setAds] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [preview, setPreview] = useState(null);
  const [templatesOpen, setTemplatesOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const [list, tpl] = await Promise.all([fetchAds(), fetchTemplates()]);
      setAds(list.ads);
      setIsAdmin(list.isAdmin);
      setTemplates(tpl.templates);
    } catch (error) {
      if (error?.status === 403) setDenied(true);
    } finally {
      setLoading(false);
    }
  }, [fetchAds, fetchTemplates]);

  useEffect(() => { load(); }, [load]);

  const onSubmit = async (ad) => {
    setBusy(true);
    try {
      await submit({ data: { id: ad.id } });
      toast.success("أُرسل الإعلان للاعتماد");
      setPreview(null);
      await load();
    } catch (error) {
      toast.error(error?.message || "تعذّر إرسال الإعلان");
    }
    setBusy(false);
  };

  const onAction = async (ad, action, note) => {
    setBusy(true);
    try {
      await review({ data: { id: ad.id, action, note } });
      toast.success(ACTION_TOAST[action] || "تم التحديث");
      setPreview(null);
      await load();
    } catch (error) {
      toast.error(error?.message || "تعذّر تنفيذ العملية");
    }
    setBusy(false);
  };

  const onDelete = async (ad) => {
    if (!window.confirm(`حذف إعلان «${ad.title}»؟`)) return;
    await remove({ data: { id: ad.id } }).catch(() => toast.error("تعذّر الحذف"));
    load();
  };

  const shown = filter === "all" ? ads : ads.filter((a) => a.status === filter);

  if (loading) return <p className="mx-auto max-w-4xl px-4 py-10 text-sm text-muted-foreground">جارٍ التحميل...</p>;

  if (denied) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-muted-foreground" />
        <h1 className="mt-4 font-heading text-xl font-bold text-primary">هذه الصفحة لمسؤولات الأقسام</h1>
        <p className="mt-2 text-sm text-muted-foreground">تُتاح إدارة الإعلانات لمسؤولات الأقسام والمديرة بعد اعتماد العضوية.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-5 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary sm:text-3xl">إدارة إعلانات القسم</h1>
          <p className="mt-1 text-sm text-muted-foreground">إنشاء إعلانات الدورات وإرسالها للاعتماد ثم نشرها وربطها بالتسجيل.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <Button variant="outline" onClick={() => setTemplatesOpen(true)}>
              <Settings2 className="ml-1 h-4 w-4" />قوالب Canva
            </Button>
          )}
          <Button onClick={() => { setEditing(null); setFormOpen(true); }}>
            <Plus className="ml-1 h-4 w-4" />إعلان جديد
          </Button>
        </div>
      </div>

      <div className="mt-4"><CanvaNotice /></div>

      <div className="mt-5 flex flex-wrap gap-2">
        {AD_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full px-3 py-1 text-xs transition-colors ${
              filter === f.value ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border py-12 text-center">
          <LayoutGrid className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">لا توجد إعلانات في هذا التصنيف.</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {shown.map((ad) => (
            <AdCard
              key={ad.id}
              ad={ad}
              isAdmin={isAdmin}
              onPreview={setPreview}
              onEdit={(a) => { setEditing(a); setFormOpen(true); }}
              onSubmit={onSubmit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      <AdFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        ad={editing}
        templates={templates}
        onSaved={load}
      />
      <AdPreviewDialog
        ad={preview}
        open={!!preview}
        onOpenChange={(v) => !v && setPreview(null)}
        onAction={onAction}
        onEdit={(a) => { setPreview(null); setEditing(a); setFormOpen(true); }}
        onSubmit={onSubmit}
        busy={busy}
        isAdmin={isAdmin}
      />
      <AdTemplatesDialog open={templatesOpen} onOpenChange={setTemplatesOpen} />
    </div>
  );
}