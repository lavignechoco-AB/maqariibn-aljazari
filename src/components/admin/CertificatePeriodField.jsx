import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function CertificatePeriodField({ form, set }) {
  return (
    <>
      <div className="space-y-2 rounded-xl border border-border bg-secondary/30 p-3">
        <div className="flex items-center justify-between gap-2">
          <Label>عبارة الفترة</Label>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <Checkbox checked={form.show_period !== false} onCheckedChange={(v) => set("show_period", !!v)} />
            إظهارها في الشهادة
          </label>
        </div>
        <Input
          value={form.period_intro || ""}
          onChange={(e) => set("period_intro", e.target.value)}
          placeholder="والتي أقيمت في الفترة من"
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <Input value={form.period_from || ""} onChange={(e) => set("period_from", e.target.value)} placeholder="من — 1 / 9 / 1447هـ" />
          <Input value={form.period_to || ""} onChange={(e) => set("period_to", e.target.value)} placeholder="إلى — 30 / 12 / 1447هـ" />
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-xs">الفترة / المدة</Label>
            <Input value={form.period || ""} onChange={(e) => set("period", e.target.value)} placeholder="الفترة الأولى 1447هـ" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">مقاس خط العبارة</Label>
            <Input
              type="number"
              min={8}
              max={60}
              value={form.period_size ?? 14}
              onChange={(e) => set("period_size", Number(e.target.value) || 14)}
            />
          </div>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-secondary/30 p-3">
        <div className="flex items-center justify-between gap-2">
          <Label>اسم الدورة أو البرنامج</Label>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <Checkbox checked={form.show_program !== false} onCheckedChange={(v) => set("show_program", !!v)} />
            إظهاره في الشهادة
          </label>
        </div>
        <Input
          value={form.program_name || ""}
          onChange={(e) => set("program_name", e.target.value)}
          placeholder="دورة حفظ جزء عمّ"
        />
        <p className="text-[11px] text-muted-foreground">يمكن سحب العبارة واسم الدورة داخل المعاينة لتحديد موضعهما.</p>
      </div>
    </>
  );
}