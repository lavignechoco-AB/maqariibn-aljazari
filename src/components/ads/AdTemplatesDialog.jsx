import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AD_CATEGORIES, AD_CATEGORY_LABEL } from "@/lib/adStatus";
import { deleteTemplate, listTemplates, saveTemplate } from "@/lib/ads-fns";

const EMPTY = { name: "", category: "hifz", design_url: "", thumbnail_url: "", brand_template_id: "", order: 0 };

export default function AdTemplatesDialog({ open, onOpenChange }) {
  const fetchTemplates = useServerFn(listTemplates);
  const save = useServerFn(saveTemplate);
  const remove = useServerFn(deleteTemplate);
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const load = () => fetchTemplates().then((r) => setTemplates(r.templates)).catch(() => setTemplates([]));

  useEffect(() => {
    if (open) load();
  }, [open]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const add = async () => {
    if (!form.name.trim()) {
      toast.error("اسم القالب مطلوب");
      return;
    }
    setBusy(true);
    try {
      await save({ data: { ...form, order: Number(form.order) || 0 } });
      setForm(EMPTY);
      await load();
      toast.success("تمت إضافة القالب");
    } catch (error) {
      toast.error(error?.message || "تعذّر حفظ القالب");
    }
    setBusy(false);
  };

  const del = async (id) => {
    if (!window.confirm("حذف هذا القالب؟")) return;
    await remove({ data: { id } }).catch(() => null);
    load();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading">مكتبة قوالب الإعلانات</DialogTitle>
          <DialogDescription>روابط قوالب Canva المعتمدة لكل نوع إعلان، يستخدمها فريق الأقسام عند إعداد التصميم.</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {templates.length === 0 && <p className="text-sm text-muted-foreground">لا توجد قوالب بعد.</p>}
          {templates.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3 py-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{t.name}</p>
                <p className="text-[11px] text-muted-foreground">{AD_CATEGORY_LABEL[t.category] || ""}</p>
              </div>
              <div className="flex items-center gap-2">
                {t.design_url && (
                  <Button asChild size="sm" variant="ghost">
                    <a href={t.design_url} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" /></a>
                  </Button>
                )}
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => del(t.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-secondary/30 p-3">
          <p className="text-sm font-medium">إضافة قالب</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="space-y-1"><Label className="text-xs">اسم القالب</Label><Input value={form.name} onChange={(e) => set("name", e.target.value)} /></div>
            <div className="space-y-1">
              <Label className="text-xs">التصنيف</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{AD_CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1 sm:col-span-2"><Label className="text-xs">رابط القالب في Canva</Label><Input dir="ltr" value={form.design_url} onChange={(e) => set("design_url", e.target.value)} /></div>
            <div className="space-y-1 sm:col-span-2"><Label className="text-xs">معرّف Brand Template (للربط التلقائي لاحقًا)</Label><Input dir="ltr" value={form.brand_template_id} onChange={(e) => set("brand_template_id", e.target.value)} /></div>
          </div>
          <Button size="sm" onClick={add} disabled={busy}>
            {busy ? <Loader2 className="ml-1 h-4 w-4 animate-spin" /> : <Plus className="ml-1 h-4 w-4" />}إضافة القالب
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}