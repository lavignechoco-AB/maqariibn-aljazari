import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Award, Eye, FileImage, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteCertificate, listCertificates } from "@/lib/server-fns";
import { CERT_TEMPLATES, certKindLabel } from "@/lib/certificateTemplates";
import CertificateDialog from "@/components/admin/CertificateDialog";
import CertificateTemplatesDialog from "@/components/admin/CertificateTemplatesDialog";
import CertificateView from "@/components/member/CertificateView";

export default function CertificatesPanel({ members }) {
  const fetchAll = useServerFn(listCertificates);
  const remove = useServerFn(deleteCertificate);
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  // شهادات الشكر تُمنح للطالبات والمعلمات والمشرفات والمديرة والإداريات، فالقائمة تضم جميع العضوات.
  const students = members;

  const load = useCallback(async () => { setItems(await fetchAll()); }, [fetchAll]);
  useEffect(() => { load(); }, [load]);

  const del = async (c) => {
    if (!confirm(`حذف «${c.title}» الصادرة لـ ${c.student_name}؟`)) return;
    try {
      await remove({ data: { id: c.id } });
      toast.success("تم الحذف");
      await load();
    } catch (e) {
      toast.error(e?.message || "تعذّر الحذف");
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary"><Award className="h-5 w-5 text-accent" />الشهادات والإجازات</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" className="border-primary/30 text-primary" onClick={() => setTemplatesOpen(true)}><FileImage className="ml-1 h-4 w-4" />قوالب الشهادات</Button>
          <Button size="sm" onClick={() => { setEditing(null); setOpen(true); }}><Plus className="ml-1 h-4 w-4" />إصدار جديد</Button>
        </div>
      </div>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">لم تصدر أي شهادات بعد.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3 py-2">
              <div>
                <p className="font-medium">{c.title}</p>
                <p className="text-xs text-muted-foreground">
                  {c.student_name}{c.recipient_title ? ` (${c.recipient_title})` : ""} • {certKindLabel(c.kind)}{c.course_title ? ` • ${c.course_title}` : ""}{c.issued_date ? ` • ${c.issued_date.replaceAll("-", "/")}` : ""}{c.serial ? ` • ${c.serial}` : ""}
                  {c.template ? ` • ${CERT_TEMPLATES[c.template]?.label || c.template}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Button size="icon" variant="ghost" className="text-primary hover:bg-primary/10" onClick={() => setViewing(c)}><Eye className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" className="text-accent hover:bg-accent/10" onClick={() => { setEditing(c); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => del(c)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <CertificateDialog open={open} onOpenChange={setOpen} record={editing} students={students} onSaved={load} />
      <CertificateView record={viewing} open={!!viewing} onOpenChange={(o) => !o && setViewing(null)} />
      <CertificateTemplatesDialog open={templatesOpen} onOpenChange={setTemplatesOpen} />
    </div>
  );
}