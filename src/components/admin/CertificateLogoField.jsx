import { useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Image } from "@/components/ui/image";

export default function CertificateLogoField({ value, preview, size, show, onLogo, onSize, onShow }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      onLogo(file_url);
      toast.success("تم رفع الشعار");
    } catch {
      toast.error("تعذّر رفع الشعار");
    }
    setBusy(false);
  };

  return (
    <div className="space-y-3 rounded-xl border border-border bg-secondary/30 p-3">
      <div className="flex items-center justify-between gap-2">
        <Label>شعار المعهد داخل الشهادة</Label>
        <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <input type="checkbox" checked={show} onChange={(e) => onShow(e.target.checked)} />
          إظهار الشعار
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {preview ? (
          <Image src={preview} alt="الشعار" fittingType="fit" className="h-20 w-20 rounded-lg border border-border bg-white p-1" />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-dashed border-border text-[11px] text-muted-foreground">
            لا شعار
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>
            {busy ? <Loader2 className="ml-1 h-4 w-4 animate-spin" /> : <Upload className="ml-1 h-4 w-4" />}
            رفع شعار خاص
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => onLogo("")}>
              <Trash2 className="ml-1 h-4 w-4" />
              رجوع لشعار المعهد
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Label className="shrink-0 text-[11px] text-muted-foreground">حجم الشعار</Label>
        <input
          type="range"
          min="20"
          max="260"
          step="2"
          value={size}
          onChange={(e) => onSize(Number(e.target.value))}
          className="h-1.5 flex-1 accent-primary"
        />
        <Input
          type="number"
          min="20"
          max="260"
          value={size}
          onChange={(e) => onSize(Math.min(260, Math.max(20, Number(e.target.value) || 20)))}
          className="h-8 w-16 text-center"
        />
      </div>

      <p className="text-[11px] text-muted-foreground">اسحبي الشعار داخل المعاينة لتحريكه، وكبّري حجمه من الشريط أو الخانة.</p>
    </div>
  );
}