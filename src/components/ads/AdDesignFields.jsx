import { useRef, useState } from "react";
import { ExternalLink, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Image } from "@/components/ui/image";
import { AD_CATEGORY_LABEL } from "@/lib/adStatus";

export default function AdDesignFields({ form, set, templates }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const template = templates.find((t) => t.id === form.template_id);
  const v = (k) => form[k] ?? "";

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      set("image_url", file_url);
      toast.success("تم رفع صورة الإعلان");
    } catch {
      toast.error("تعذّر رفع الصورة");
    }
    setBusy(false);
  };

  return (
    <div className="space-y-4 rounded-xl border border-border bg-secondary/30 p-4">
      <p className="text-xs text-muted-foreground">
        صورة الإعلان النهائية (المصدَّرة من Canva) تُحفظ في المنصة وتظهر للزوار. ارفعيها هنا، وضعي رابط التصميم للرجوع إليه وتعديله لاحقًا.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {form.image_url ? (
          <Image src={form.image_url} alt="صورة الإعلان" className="h-24 w-32 rounded-lg border border-border object-cover" />
        ) : (
          <div className="flex h-24 w-32 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
            لا صورة
          </div>
        )}
        <div className="space-y-2">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>
            {busy ? <Loader2 className="ml-1 h-4 w-4 animate-spin" /> : <Upload className="ml-1 h-4 w-4" />}
            رفع الصورة النهائية
          </Button>
          <p className="text-[11px] text-muted-foreground">(stored publicly — anyone with the link can open them)</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs">قالب الإعلان</Label>
          <Select
            value={form.template_id || "none"}
            onValueChange={(id) => {
              if (id === "none") {
                set("template_id", "");
                set("template_name", "");
                return;
              }
              const t = templates.find((x) => x.id === id);
              set("template_id", id);
              set("template_name", t?.name || "");
            }}
          >
            <SelectTrigger><SelectValue placeholder="بدون قالب" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">بدون قالب</SelectItem>
              {templates.map((t) => (
                <SelectItem key={t.id} value={t.id}>{t.name} — {AD_CATEGORY_LABEL[t.category]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">معرّف التصميم في Canva</Label>
          <Input value={v("canva_design_id")} onChange={(e) => set("canva_design_id", e.target.value)} dir="ltr" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">رابط التصميم في Canva</Label>
          <Input value={v("canva_design_url")} onChange={(e) => set("canva_design_url", e.target.value)} dir="ltr" placeholder="https://www.canva.com/design/..." />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">نسخة التصميم</Label>
          <Input value={v("canva_version")} onChange={(e) => set("canva_version", e.target.value)} dir="ltr" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {template?.design_url && (
          <Button asChild type="button" variant="outline" size="sm">
            <a href={template.design_url} target="_blank" rel="noreferrer">
              <ExternalLink className="ml-1 h-4 w-4" />فتح القالب في Canva
            </a>
          </Button>
        )}
        {form.canva_design_url && (
          <Button asChild type="button" variant="outline" size="sm">
            <a href={form.canva_design_url} target="_blank" rel="noreferrer">
              <ExternalLink className="ml-1 h-4 w-4" />تعديل التصميم في Canva
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}