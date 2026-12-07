import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { listCertificateTemplates, saveCertificateTemplate } from "@/lib/server-fns";
import { CERT_KINDS } from "@/lib/certificateTemplates";
import CertificateDesignField from "@/components/admin/CertificateDesignField";

export default function CertificateTemplatesDialog({ open, onOpenChange }) {
  const fetchAll = useServerFn(listCertificateTemplates);
  const save = useServerFn(saveCertificateTemplate);
  const [designs, setDesigns] = useState({});

  const load = useCallback(async () => {
    const rows = await fetchAll();
    setDesigns(Object.fromEntries(rows.map((r) => [r.kind, r.design_url || ""])));
  }, [fetchAll]);

  useEffect(() => {
    if (!open) return;
    load().catch(() => setDesigns({}));
  }, [open, load]);

  const setDesign = async (kind, url) => {
    setDesigns((d) => ({ ...d, [kind]: url }));
    try {
      await save({ data: { kind, design_url: url } });
      toast.success("تم تثبيت القالب");
    } catch (e) {
      toast.error(e?.message || "تعذّر الحفظ");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader><DialogTitle>قوالب الشهادات المثبّتة</DialogTitle></DialogHeader>
        <p className="text-xs text-muted-foreground">
          ارفعي تصميمًا لكل نوع، وسيُستخدم تلقائيًا في كل شهادة من هذا النوع عند العرض والطباعة وتحميل PDF.
        </p>
        <div className="grid gap-4">
          {CERT_KINDS.map((k) => (
            <div key={k.value} className="space-y-1">
              <p className="font-heading text-sm font-bold text-primary">{k.label}</p>
              <CertificateDesignField
                value={designs[k.value] || ""}
                onChange={(v) => setDesign(k.value, v)}
                label="التصميم المثبّت"
                hint="يُستخدم هذا التصميم لكل شهادات هذا النوع، ويمكنك استبداله في شهادة معيّنة بتصميم خاص."
              />
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}