import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, X } from "lucide-react";

export default function ProgramStatsEditor({ items, onChange }) {
  const update = (i, key, value) => onChange(items.map((row, idx) => (idx === i ? { ...row, [key]: value } : row)));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">توزيع المستفيدات حسب البرامج</span>
        <Button type="button" size="sm" variant="outline" className="border-primary/30 text-primary" onClick={() => onChange([...items, { name: "", beneficiaries: "" }])}>
          <Plus className="ml-1 h-4 w-4" />إضافة برنامج
        </Button>
      </div>
      {items.map((row, i) => (
        <div key={i} className="flex gap-2">
          <Input placeholder="اسم البرنامج" value={row.name} onChange={(e) => update(i, "name", e.target.value)} />
          <Input type="number" min="0" placeholder="العدد" className="w-28" value={row.beneficiaries} onChange={(e) => update(i, "beneficiaries", e.target.value)} />
          <Button type="button" size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => onChange(items.filter((_, idx) => idx !== i))}><X className="h-4 w-4" /></Button>
        </div>
      ))}
    </div>
  );
}