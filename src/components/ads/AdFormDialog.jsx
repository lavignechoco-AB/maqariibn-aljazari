import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { saveAd } from "@/lib/ads-fns";
import AdFormFields from "@/components/ads/AdFormFields";
import AdDesignFields from "@/components/ads/AdDesignFields";

const EMPTY = {
  title: "",
  category: "hifz",
  department: "",
  description: "",
  objectives: "",
  teacher_name: "",
  image_url: "",
  registration_start: "",
  registration_end: "",
  start_date: "",
  end_date: "",
  study_days: "",
  time: "",
  seats: "",
  show_seats: false,
  audience: "",
  requirements: "",
  level: "",
  registration_url: "",
  zoom_link: "",
  contact: "",
  extra_info: "",
  template_id: "",
  template_name: "",
  canva_design_url: "",
  canva_design_id: "",
  canva_version: "",
};

export default function AdFormDialog({ open, onOpenChange, ad, templates, onSaved }) {
  const save = useServerFn(saveAd);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setForm(ad ? { ...EMPTY, ...ad, seats: ad.seats ?? "" } : EMPTY);
  }, [open, ad]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async () => {
    if (!form.title.trim()) {
      toast.error("اسم الدورة مطلوب");
      return;
    }
    setSaving(true);
    try {
      await save({
        data: {
          ...form,
          seats: form.seats === "" || form.seats === null ? undefined : Number(form.seats),
        },
      });
      toast.success("تم حفظ الإعلان كمسودة");
      onSaved();
      onOpenChange(false);
    } catch (error) {
      toast.error(error?.message || "تعذّر حفظ الإعلان");
    }
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-heading">{ad ? "تعديل الإعلان" : "إعلان دورة جديدة"}</DialogTitle>
          <DialogDescription>يُحفظ الإعلان كمسودة، ويُنشر بعد اعتماد المديرة فقط.</DialogDescription>
        </DialogHeader>

        <AdFormFields form={form} set={set} />
        <AdDesignFields form={form} set={set} templates={templates} />

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>إلغاء</Button>
          <Button onClick={submit} disabled={saving}>
            {saving ? <Loader2 className="ml-1 h-4 w-4 animate-spin" /> : <Save className="ml-1 h-4 w-4" />}
            حفظ كمسودة
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}