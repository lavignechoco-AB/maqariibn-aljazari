import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { CERT_FONTS } from "@/lib/certificateTemplates";

export default function CertificateNameStyle({ form, set }) {
  return (
    <div className="grid gap-4 rounded-lg border border-border bg-secondary/20 p-3">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">اسم الطالبة في الشهادة</p>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <Checkbox checked={form.show_student !== false} onCheckedChange={(v) => set("show_student", !!v)} />
            إظهار الاسم
          </label>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="space-y-1">
            <Label className="text-xs">نوع الخط</Label>
            <Select value={form.student_font || "Amiri"} onValueChange={(v) => set("student_font", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CERT_FONTS.map((f) => (
                  <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">المقاس</Label>
            <Input
              type="number"
              min={10}
              max={120}
              value={form.student_size ?? 30}
              onChange={(e) => set("student_size", Number(e.target.value))}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">اللون</Label>
            <div className="flex items-center gap-2">
              <Input
                type="color"
                value={form.student_color || "#004f80"}
                onChange={(e) => set("student_color", e.target.value)}
                className="h-9 w-12 shrink-0 cursor-pointer p-1"
              />
              <Input value={form.student_color || "#004f80"} onChange={(e) => set("student_color", e.target.value)} dir="ltr" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">اسم المعلمة</p>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <Checkbox checked={form.show_issued_by !== false} onCheckedChange={(v) => set("show_issued_by", !!v)} />
            إظهار الاسم
          </label>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="space-y-1">
            <Label className="text-xs">اللقب (الشيخة / المعلمة)</Label>
            <Input value={form.issued_by_title || ""} onChange={(e) => set("issued_by_title", e.target.value)} placeholder="الشيخة" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">مقاس الاسم</Label>
            <Input
              type="number"
              min={10}
              max={80}
              value={form.issued_by_size ?? 14}
              onChange={(e) => set("issued_by_size", Number(e.target.value))}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">مقاس اللقب</Label>
            <Input
              type="number"
              min={8}
              max={80}
              value={form.issued_by_title_size ?? 10}
              onChange={(e) => set("issued_by_title_size", Number(e.target.value))}
            />
          </div>
        </div>
      </div>
    </div>
  );
}