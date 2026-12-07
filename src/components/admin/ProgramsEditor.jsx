import { useState } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProgramDialog from "@/components/admin/ProgramDialog";
import { deleteProgram, moveProgram } from "@/lib/contentApi";

export default function ProgramsEditor({ programs, saved, onChanged }) {
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const run = async (fn, msg) => { await fn(); await onChanged(); if (msg) toast.success(msg); };

  if (!saved) return <p className="text-muted-foreground">لم تُحفظ البرامج بعد في قاعدة البيانات.</p>;
  return (
    <div className="space-y-3">
      <Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="ml-2 h-4 w-4" />إضافة برنامج</Button>
      {programs.map((p, i) => (
        <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3 sm:gap-3">
          {p.image_url && <img src={p.image_url} alt="" className="h-12 w-12 rounded-lg object-cover sm:h-14 sm:w-14" />}
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium sm:text-base">{p.title}</p></div>
          <Button size="icon" variant="ghost" className="text-primary hover:bg-primary/10" disabled={i === 0} onClick={() => run(() => moveProgram(programs, i, -1))}><ArrowUp className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" className="text-primary hover:bg-primary/10" disabled={i === programs.length - 1} onClick={() => run(() => moveProgram(programs, i, 1))}><ArrowDown className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" className="text-accent hover:bg-accent/10" onClick={() => { setEditing(p); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => confirm("حذف هذا البرنامج؟ يمكن استرجاعه من النسخ السابقة.") && run(() => deleteProgram(p), "تم الحذف")}><Trash2 className="h-4 w-4" /></Button>
        </div>
      ))}
      <ProgramDialog program={editing} open={open} onClose={() => setOpen(false)} onSaved={onChanged} nextOrder={programs.length + 1} />
    </div>
  );
}