import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AD_CATEGORIES } from "@/lib/adStatus";

function Field({ label, children, full }) {
  return (
    <div className={`space-y-1.5 ${full ? "sm:col-span-2" : ""}`}>
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

export default function AdFormFields({ form, set }) {
  const v = (k) => form[k] ?? "";
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="اسم الدورة">
          <Input value={v("title")} onChange={(e) => set("title", e.target.value)} placeholder="مثال: دورة حفظ جزء عمّ" />
        </Field>
        <Field label="القسم التابع له">
          <Input value={v("department")} onChange={(e) => set("department", e.target.value)} placeholder="قسم الحفظ" />
        </Field>
        <Field label="التصنيف">
          <Select value={form.category || "hifz"} onValueChange={(x) => set("category", x)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {AD_CATEGORIES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="اسم المعلمة">
          <Input value={v("teacher_name")} onChange={(e) => set("teacher_name", e.target.value)} />
        </Field>
        <Field label="وصف الدورة" full>
          <Textarea rows={3} value={v("description")} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <Field label="أهداف الدورة" full>
          <Textarea rows={2} value={v("objectives")} onChange={(e) => set("objectives", e.target.value)} />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <Field label="بداية التسجيل">
          <Input type="date" value={v("registration_start")} onChange={(e) => set("registration_start", e.target.value)} />
        </Field>
        <Field label="نهاية التسجيل">
          <Input type="date" value={v("registration_end")} onChange={(e) => set("registration_end", e.target.value)} />
        </Field>
        <Field label="بداية الدورة">
          <Input type="date" value={v("start_date")} onChange={(e) => set("start_date", e.target.value)} />
        </Field>
        <Field label="نهاية الدورة">
          <Input type="date" value={v("end_date")} onChange={(e) => set("end_date", e.target.value)} />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="أيام الدراسة">
          <Input value={v("study_days")} onChange={(e) => set("study_days", e.target.value)} placeholder="الأحد والثلاثاء" />
        </Field>
        <Field label="وقت المحاضرات">
          <Input value={v("time")} onChange={(e) => set("time", e.target.value)} placeholder="٥:٠٠ مساءً" />
        </Field>
        <Field label="عدد المقاعد">
          <Input type="number" min="0" value={v("seats")} onChange={(e) => set("seats", e.target.value)} />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-xs text-muted-foreground">
        <Checkbox checked={!!form.show_seats} onCheckedChange={(c) => set("show_seats", !!c)} />
        إظهار عدد المقاعد المتبقية للزوار
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="الفئة المستهدفة">
          <Input value={v("audience")} onChange={(e) => set("audience", e.target.value)} />
        </Field>
        <Field label="المستوى المطلوب">
          <Input value={v("level")} onChange={(e) => set("level", e.target.value)} />
        </Field>
        <Field label="شروط الالتحاق" full>
          <Textarea rows={2} value={v("requirements")} onChange={(e) => set("requirements", e.target.value)} />
        </Field>
        <Field label="رابط التسجيل (اختياري)">
          <Input value={v("registration_url")} onChange={(e) => set("registration_url", e.target.value)} dir="ltr" />
        </Field>
        <Field label="رابط Zoom عند الحاجة">
          <Input value={v("zoom_link")} onChange={(e) => set("zoom_link", e.target.value)} dir="ltr" />
        </Field>
        <Field label="وسيلة التواصل والاستفسار">
          <Input value={v("contact")} onChange={(e) => set("contact", e.target.value)} />
        </Field>
        <Field label="معلومات إضافية" full>
          <Textarea rows={2} value={v("extra_info")} onChange={(e) => set("extra_info", e.target.value)} />
        </Field>
      </div>
    </div>
  );
}