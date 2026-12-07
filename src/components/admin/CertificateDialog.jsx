import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  getCertificateDesigns,
  getCertificateKindTemplate,
  saveCertificate,
  saveCertificateKindTemplate,
  saveCertificatePositions,
} from "@/lib/server-fns";
import { listStudentCourses } from "@/lib/evaluation-fns";
import { CERT_KINDS, CERT_RECIPIENT_TITLES, CERT_TEMPLATE_OPTIONS, certKindLabel } from "@/lib/certificateTemplates";
import { roleLabel } from "@/lib/roles";
import CertificatePeriodField from "@/components/admin/CertificatePeriodField";
import { Image } from "@/components/ui/image";
import CertificateFieldsEditor from "@/components/admin/CertificateFieldsEditor";
import CertificateSignaturesEditor from "@/components/admin/CertificateSignaturesEditor";
import CertificateFilesEditor from "@/components/admin/CertificateFilesEditor";
import CertificateDesignField from "@/components/admin/CertificateDesignField";
import CertificateBlocksEditor from "@/components/admin/CertificateBlocksEditor";
import CertificateNameStyle from "@/components/admin/CertificateNameStyle";
import CertificateLogoField from "@/components/admin/CertificateLogoField";
import useIdentity from "@/hooks/useIdentity";
import CertificateArtboard from "@/components/certificate/CertificateArtboard";
import { base44 } from "@/api/base44Client";

const cleanLayout = (layout) =>
  Object.fromEntries(
    Object.entries(layout || {}).filter(([, p]) => p && typeof p.x === "number" && typeof p.y === "number"),
  );

const EMPTY = { student_id: "", student_name: "", course_id: "", course_title: "", kind: "ijazah", template: "classic", design_url: "", content_blocks: [], title: "", period: "", period_intro: "والتي أقيمت في الفترة من", period_from: "", period_to: "", period_size: 14, show_period: true, program_name: "", show_program: true, sanad: "", grade: "", percentage: "", recipient_title: "", show_student: true, show_issued_by: true, issued_date: "", issued_by: "", notes: "", fields: [], signatures: [], stamps: [], attachments: [], layout: {}, logo_url: "", logo_size: 90, show_logo: true, student_font: "Amiri", student_size: 30, student_color: "#004f80", issued_by_title: "", issued_by_size: 14, issued_by_title_size: 10 };

export default function CertificateDialog({ open, onOpenChange, record, students, onSaved }) {
  const save = useServerFn(saveCertificate);
  const fetchDesigns = useServerFn(getCertificateDesigns);
  const fetchKindTemplate = useServerFn(getCertificateKindTemplate);
  const storeKindTemplateFn = useServerFn(saveCertificateKindTemplate);
  const storePositionsFn = useServerFn(saveCertificatePositions);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [savingPositions, setSavingPositions] = useState(false);
  const [designs, setDesigns] = useState({});
  const [stampUrls, setStampUrls] = useState({});
  const [courses, setCourses] = useState([]);
  const fetchStudentCourses = useServerFn(listStudentCourses);

  // دورات المكرَّمة المقبولة، ولا تُتاح شهادة الدورة قبل وصول تقييمها.
  useEffect(() => {
    if (!open || !form.student_id) {
      setCourses([]);
      return;
    }
    let cancelled = false;
    fetchStudentCourses({ data: { student_id: form.student_id } })
      .then((rows) => !cancelled && setCourses(rows))
      .catch(() => !cancelled && setCourses([]));
    return () => {
      cancelled = true;
    };
  }, [open, form.student_id, fetchStudentCourses]);

  useEffect(() => {
    if (!open) return;
    fetchDesigns().then(setDesigns).catch(() => setDesigns({}));
  }, [open, fetchDesigns]);

  useEffect(() => {
    if (!open) return;
    setForm(
      record
        ? { ...EMPTY, ...record, content_blocks: record.content_blocks || [], fields: record.fields || [], signatures: record.signatures || [], stamps: record.stamps || [], attachments: record.attachments || [] }
        : EMPTY,
    );
  }, [open, record]);

  // Loads the saved default template of the selected kind (body, period, positions) for new certificates.
  useEffect(() => {
    if (!open || record) return;
    const kind = form.kind;
    let cancelled = false;
    fetchKindTemplate({ data: { kind } })
      .then((tpl) => {
        if (cancelled || !tpl) return;
        setForm((f) => ({
          ...EMPTY,
          ...tpl,
          kind,
          student_id: f.student_id,
          student_name: f.student_name,
          recipient_title: f.recipient_title,
          design_url: "",
          issued_date: f.issued_date,
        }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open, record, form.kind, fetchKindTemplate]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const pickStudent = (id) => {
    const s = students.find((x) => x.id === id);
    setForm((f) => ({
      ...f,
      student_id: id,
      student_name: s?.full_name || s?.email || "",
      course_id: "",
      course_title: "",
      recipient_title: s?.member_role ? roleLabel(s.member_role) : f.recipient_title || "",
    }));
  };
  const pickCourse = (value) => {
    if (value === "none") return setForm((f) => ({ ...f, course_id: "", course_title: "" }));
    const c = courses.find((x) => x.course_id === value);
    setForm((f) => ({
      ...f,
      course_id: value,
      course_title: c?.course_title || "",
      program_name: f.program_name || c?.course_title || "",
    }));
  };
  const previewDesign = form.design_url || designs[form.kind] || "";
  const { identity } = useIdentity();
  const logoPreview = form.logo_url || identity.logo_url || "";

  const stampKey = (form.stamps || []).map((s) => s.file_uri).join("|");
  useEffect(() => {
    if (!open) return;
    const files = [...new Set((stampKey || "").split("|").filter(Boolean))];
    if (!files.length) {
      setStampUrls({});
      return;
    }
    let cancelled = false;
    Promise.all(
      files.map(async (uri) => {
        try {
          const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri });
          return [uri, signed_url];
        } catch {
          return [uri, ""];
        }
      }),
    ).then((rows) => {
      if (!cancelled) setStampUrls(Object.fromEntries(rows));
    });
    return () => { cancelled = true; };
  }, [open, stampKey]);

  const moveElement = (kind, index, patch) => {
    if (kind === "layout") {
      setForm((f) => ({ ...f, layout: { ...(f.layout || {}), [index]: { ...(f.layout?.[index] || {}), ...patch } } }));
      return;
    }
    setForm((f) => ({ ...f, [kind]: (f[kind] || []).map((row, i) => (i === index ? { ...row, ...patch } : row)) }));
  };

  const submit = async () => {
    if (!form.title.trim()) return toast.error("اكتبي عنوان الشهادة");
    setSaving(true);
    try {
      await save({
        data: {
          ...form,
          id: record?.id,
          student_id: form.student_id || "",
          student_name: form.student_name || "طالبة تجريبية",
          content_blocks: (form.content_blocks || []).filter((b) => (b.text || "").trim()),
          fields: form.fields.filter((f) => f.label.trim()),
          signatures: form.signatures.filter((s) => s.name.trim()),
          layout: cleanLayout(form.layout),
        },
      });
      toast.success(record ? "تم التحديث" : "تم إصدار الشهادة");
      onOpenChange(false);
      await onSaved();
    } catch (e) {
      toast.error(e?.message || "تعذّر الحفظ");
    }
    setSaving(false);
  };

  const storeTemplate = async () => {
    setSavingTemplate(true);
    try {
      await storeKindTemplateFn({
        data: {
          kind: form.kind,
          title: form.title || "",
          template: form.template || "classic",
          content_blocks: (form.content_blocks || []).filter((b) => (b.text || "").trim()),
          period_intro: form.period_intro || "",
          period_from: form.period_from || "",
          period_to: form.period_to || "",
          period_size: form.period_size || 14,
          show_period: form.show_period !== false,
          program_name: form.program_name || "",
          show_program: form.show_program !== false,
          recipient_title: form.recipient_title || "",
          show_student: form.show_student !== false,
          show_issued_by: form.show_issued_by !== false,
          student_font: form.student_font || "Amiri",
          student_size: form.student_size || 30,
          student_color: form.student_color || "#004f80",
          layout: cleanLayout(form.layout),
          logo_size: form.logo_size || 90,
          show_logo: form.show_logo !== false,
          issued_by_size: form.issued_by_size || 14,
          issued_by_title_size: form.issued_by_title_size || 10,
        },
      });
      toast.success(`تم حفظ نموذج ${certKindLabel(form.kind)}`);
    } catch (e) {
      toast.error(e?.message || "تعذّر حفظ النموذج");
    }
    setSavingTemplate(false);
  };

  const storePositions = async () => {
    setSavingPositions(true);
    try {
      await storePositionsFn({
        data: {
          layout: cleanLayout(form.layout),
          logo_size: form.logo_size || 90,
          show_logo: form.show_logo !== false,
          issued_by_size: form.issued_by_size || 14,
          issued_by_title_size: form.issued_by_title_size || 10,
        },
      });
      toast.success("تم حفظ المواضع لكل أنواع الشهادات");
    } catch (e) {
      toast.error(e?.message || "تعذّر حفظ المواضع");
    }
    setSavingPositions(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader><DialogTitle>{record ? "تعديل الشهادة" : "إصدار شهادة / إجازة"}</DialogTitle></DialogHeader>
        <div className="grid gap-4">
          <div className="space-y-1">
            <CertificateArtboard record={form} design={previewDesign} logo={logoPreview} urls={stampUrls} interactive onChange={moveElement} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-muted-foreground">اسحبي أي عبارة أو توقيع أو ختم لتحريكه بحرية، وتُحفظ المواضع مع الشهادة.</p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" disabled={savingTemplate} onClick={storeTemplate}>
                  {savingTemplate ? "جارٍ الحفظ..." : `حفظ كنموذج لـ${certKindLabel(form.kind)}`}
                </Button>
                <Button type="button" variant="ghost" size="sm" disabled={savingPositions} onClick={storePositions}>
                  {savingPositions ? "جارٍ الحفظ..." : "تطبيق المواضع على كل الأنواع"}
                </Button>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label>المكرَّمة</Label>
              <Select value={form.student_id} onValueChange={pickStudent}>
                <SelectTrigger><SelectValue placeholder="اختاري المكرَّمة" /></SelectTrigger>
                <SelectContent>
                  {students.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.full_name || s.email}
                      {s.member_role ? ` — ${roleLabel(s.member_role)}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>الصفة في الشهادة</Label>
              <Select
                value={form.recipient_title || "none"}
                onValueChange={(v) => set("recipient_title", v === "none" ? "" : v)}
              >
                <SelectTrigger><SelectValue placeholder="بدون" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">بدون</SelectItem>
                  {CERT_RECIPIENT_TITLES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>النوع</Label>
              <Select value={form.kind} onValueChange={(v) => set("kind", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{CERT_KINDS.map((k) => <SelectItem key={k.value} value={k.value}>{k.label}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>

          {form.student_id && (
            <div className="space-y-2">
              <Label>الدورة (تُصدر الشهادة بعد وصول تقييمها)</Label>
              <Select value={form.course_id || "none"} onValueChange={pickCourse}>
                <SelectTrigger><SelectValue placeholder="بدون دورة" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">بدون دورة (شهادة شكر أو عامة)</SelectItem>
                  {courses.map((c) => (
                    <SelectItem key={c.course_id} value={c.course_id} disabled={!c.evaluated}>
                      {c.course_title || "دورة"}
                      {c.evaluated ? "" : " — بانتظار التقييم"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <CertificateDesignField value={form.design_url} onChange={(v) => set("design_url", v)} />
          {!form.design_url && designs[form.kind] && (
            <div className="flex items-center gap-2 rounded-lg bg-accent/10 px-3 py-2 text-[11px] text-muted-foreground">
              <Image src={designs[form.kind]} alt="القالب المثبّت" className="h-10 w-14 rounded object-cover" />
              سيُستخدم القالب المثبّت لهذا النوع تلقائيًا.
            </div>
          )}

          <div className="space-y-2">
            <Label>أو قالب جاهز (يُستخدم إذا لم يُرفع تصميم)</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CERT_TEMPLATE_OPTIONS.map((t) => (
                <button key={t.value} type="button" onClick={() => set("template", t.value)} className={`rounded-xl border px-2 py-2 text-xs font-medium ${form.template === t.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground/70 hover:bg-secondary"}`}>{t.label}</button>
              ))}
            </div>
          </div>

          <CertificateBlocksEditor items={form.content_blocks || []} onChange={(v) => set("content_blocks", v)} />

          <div className="space-y-2"><Label>العنوان</Label><Input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="إجازة في رواية حفص عن عاصم" /></div>

          <CertificateNameStyle form={form} set={set} />

          <CertificateLogoField
            value={form.logo_url}
            preview={logoPreview}
            size={form.logo_size || 90}
            show={form.show_logo !== false}
            onLogo={(v) => set("logo_url", v)}
            onSize={(v) => set("logo_size", v)}
            onShow={(v) => set("show_logo", v)}
          />

          <CertificatePeriodField form={form} set={set} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label>تاريخ الإصدار</Label><Input type="date" value={form.issued_date || ""} onChange={(e) => set("issued_date", e.target.value)} /></div>
            <div className="space-y-2"><Label>التقدير</Label><Input value={form.grade} onChange={(e) => set("grade", e.target.value)} placeholder="ممتاز" /></div>
            <div className="space-y-2"><Label>النسبة (لشهادة الاجتياز)</Label><Input value={form.percentage || ""} onChange={(e) => set("percentage", e.target.value)} placeholder="98%" /></div>
            <div className="space-y-2"><Label>المجيزة</Label><Input value={form.issued_by} onChange={(e) => set("issued_by", e.target.value)} /></div>
          </div>

          <div className="space-y-2"><Label>السند وسلسلة الرواية</Label><Textarea rows={4} value={form.sanad} onChange={(e) => set("sanad", e.target.value)} placeholder="عن فلانة عن فلانة... بسند متصل" /></div>

          <CertificateFieldsEditor items={form.fields} onChange={(v) => set("fields", v)} />
          <CertificateSignaturesEditor items={form.signatures} onChange={(v) => set("signatures", v)} />
          <CertificateFilesEditor label="الأختام" items={form.stamps} onChange={(v) => set("stamps", v)} />
          <CertificateFilesEditor label="ملفات مرفقة" items={form.attachments} onChange={(v) => set("attachments", v)} withName />

          <div className="space-y-2"><Label>ملاحظات</Label><Input value={form.notes} onChange={(e) => set("notes", e.target.value)} /></div>
          <Button onClick={submit} disabled={saving}>{saving ? "جارٍ الحفظ..." : "حفظ"}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}