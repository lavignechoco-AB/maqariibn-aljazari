import { ArrowDown, ArrowUp, Bold, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CERT_FONTS, CERT_TOKENS } from "@/lib/certificateTemplates";

const ALIGNS = [
  { value: "right", label: "يمين" },
  { value: "center", label: "وسط" },
  { value: "left", label: "يسار" },
];

const NEW_BLOCK = { text: "", font: "Tajawal", size: 20, align: "center", bold: false, color: "#11222c" };

export default function CertificateBlocksEditor({ items, onChange }) {
  const list = items || [];

  const update = (index, patch) => onChange(list.map((b, i) => (i === index ? { ...b, ...patch } : b)));
  const move = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const remove = (index) => onChange(list.filter((_, i) => i !== index));

  return (
    <div className="space-y-2 rounded-xl border border-border bg-secondary/30 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label>متن الشهادة والعبارات</Label>
        <Button type="button" size="sm" variant="outline" onClick={() => onChange([...list, { ...NEW_BLOCK }])}>
          <Plus className="ml-1 h-4 w-4" />إضافة عبارة
        </Button>
      </div>
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        يمكنك استخدام: {CERT_TOKENS.map((t) => `{{${t}}}`).join(" • ")}
      </p>

      {list.length === 0 && (
        <p className="rounded-lg border border-dashed border-border px-3 py-4 text-center text-xs text-muted-foreground">
          {"أضيفي عبارات الشهادة (مثل: تُمنح هذه الشهادة للطالبة {{student_name}}…)."}
        </p>
      )}

      {list.map((block, index) => (
        <div key={index} className="space-y-2 rounded-lg border border-border bg-card p-2.5">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-bold text-muted-foreground">العبارة {index + 1}</span>
            <div className="flex items-center gap-1">
              <Button type="button" size="icon" variant="ghost" className="h-7 w-7 text-primary" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp className="h-3.5 w-3.5" /></Button>
              <Button type="button" size="icon" variant="ghost" className="h-7 w-7 text-primary" disabled={index === list.length - 1} onClick={() => move(index, 1)}><ArrowDown className="h-3.5 w-3.5" /></Button>
              <Button type="button" size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => remove(index)}><Trash2 className="h-3.5 w-3.5" /></Button>
            </div>
          </div>

          <Textarea rows={2} value={block.text} onChange={(e) => update(index, { text: e.target.value })} placeholder="تُمنح هذه الشهادة للطالبة {{student_name}}" />

          <div className="grid gap-2 sm:grid-cols-[1fr_90px_1fr]">
            <Select value={block.font || "Tajawal"} onValueChange={(v) => update(index, { font: v })}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>{CERT_FONTS.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}</SelectContent>
            </Select>
            <Input type="number" min={10} max={64} className="h-8 text-xs" value={block.size || 16} onChange={(e) => update(index, { size: Number(e.target.value) })} />
            <div className="flex items-center gap-1">
              {ALIGNS.map((a) => (
                <Button key={a.value} type="button" size="sm" variant={(block.align || "center") === a.value ? "default" : "outline"} className="h-8 flex-1 px-1 text-[11px]" onClick={() => update(index, { align: a.value })}>{a.label}</Button>
              ))}
              <Button type="button" size="icon" variant={block.bold ? "default" : "outline"} className="h-8 w-8" onClick={() => update(index, { bold: !block.bold })}><Bold className="h-3.5 w-3.5" /></Button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Label className="text-[11px] text-muted-foreground">لون العبارة</Label>
            <input
              type="color"
              value={block.color || "#11222c"}
              onChange={(e) => update(index, { color: e.target.value })}
              className="h-8 w-10 cursor-pointer rounded border border-input bg-transparent p-0.5"
              title="لون العبارة"
            />
            <span className="font-mono text-[11px] text-muted-foreground">{block.color || "#11222c"}</span>
          </div>
        </div>
      ))}
    </div>
  );
}