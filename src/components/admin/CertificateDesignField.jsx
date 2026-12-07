import { useRef, useState } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Image } from "@/components/ui/image";

export default function CertificateDesignField({ value, onChange, label = "تصميم الشهادة الخاص (اختياري)", hint }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const upload = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      onChange(file_url);
      toast.success("تم رفع تصميم الشهادة");
    } catch {
      toast.error("تعذّر رفع التصميم");
    }
    setBusy(false);
  };

  return (
    <div className="space-y-2 rounded-xl border border-border bg-secondary/30 p-3">
      <Label>{label}</Label>
      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          <Image src={value} alt="تصميم الشهادة" className="h-24 w-36 rounded-lg border border-border object-cover" />
        ) : (
          <div className="flex h-24 w-36 items-center justify-center rounded-lg border border-dashed border-border text-[11px] text-muted-foreground">
            لا تصميم مرفوع
          </div>
        )}
        <div className="space-y-2">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => fileRef.current?.click()}>
            {busy ? <Loader2 className="ml-1 h-4 w-4 animate-spin" /> : <Upload className="ml-1 h-4 w-4" />}
            {value ? "تغيير التصميم" : "رفع تصميم الشهادة"}
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => onChange("")}>
              <Trash2 className="ml-1 h-4 w-4" />إزالة
            </Button>
          )}
        </div>
      </div>
      <p className="text-[11px] text-muted-foreground">
        {hint || "يُستخدم التصميم المرفوع بدل القالب الجاهز، وتُطبع عليه بيانات الشهادة. الأفضل صورة عمودية عالية الدقة (PNG أو JPG)."}
        (stored publicly — anyone with the link can open them)
      </p>
    </div>
  );
}