import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ImageField from "@/components/admin/ImageField";
import { saveProgram } from "@/lib/contentApi";

export default function ProgramDialog({ program, open, onClose, onSaved, nextOrder }) {
  const [f, setF] = useState({ title: "", description: "", image_url: "" });
  useEffect(() => { setF(program ? { title: program.title, description: program.description || "", image_url: program.image_url || "" } : { title: "", description: "", image_url: "" }); }, [program, open]);

  const save = async () => {
    if (!f.title.trim()) return toast.error("عنوان البرنامج مطلوب");
    await saveProgram(program, { ...f, order: program?.order ?? nextOrder });
    await onSaved();
    toast.success("تم حفظ البرنامج");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto" dir="rtl">
        <DialogHeader><DialogTitle>{program ? "تعديل البرنامج" : "إضافة برنامج"}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2"><Label>العنوان</Label><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div className="space-y-2"><Label>الوصف</Label><Textarea rows={6} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></div>
          <ImageField label="صورة البرنامج" value={f.image_url} onChange={(u) => setF({ ...f, image_url: u })} />
          <Button onClick={save}>حفظ</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}