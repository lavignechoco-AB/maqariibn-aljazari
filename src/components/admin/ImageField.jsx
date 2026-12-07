import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { uploadImage } from "@/lib/contentApi";

export default function ImageField({ label, value, onChange }) {
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    onChange(await uploadImage(f));
    setBusy(false);
  };
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {value && <img src={value} alt="" className="max-h-32 rounded-lg border bg-white object-contain p-1" />}
      <Button type="button" variant="outline" size="sm" asChild disabled={busy}>
        <label className="cursor-pointer">
          {busy ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Upload className="ml-2 h-4 w-4" />}
          {value ? "استبدال الصورة" : "رفع صورة"}
          <input type="file" accept="image/*" className="hidden" onChange={pick} />
        </label>
      </Button>
    </div>
  );
}