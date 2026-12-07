import { useEffect, useRef, useState } from "react";
import { Download, Paperclip, Printer } from "lucide-react";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { getCertificateDesigns } from "@/lib/server-fns";
import useIdentity from "@/hooks/useIdentity";
import { CERT_TEMPLATES, certKindLabel, certPeriodText, fillCertificateText } from "@/lib/certificateTemplates";
import { blockPosition, metaPosition, signaturePosition, stampPosition } from "@/lib/certificateLayout";
import CertificateArtboard from "@/components/certificate/CertificateArtboard";

const esc = (s) =>
  String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export default function CertificateView({ record, open, onOpenChange }) {
  const [urls, setUrls] = useState({});
  const [designs, setDesigns] = useState({});
  const [busy, setBusy] = useState(false);
  const captureRef = useRef(null);
  const fetchDesigns = useServerFn(getCertificateDesigns);
  const { identity } = useIdentity();

  useEffect(() => {
    if (!open) return;
    fetchDesigns().then(setDesigns).catch(() => setDesigns({}));
  }, [open, fetchDesigns]);

  useEffect(() => {
    if (!open || !record) return;
    let cancelled = false;
    const files = [...(record.stamps || []), ...(record.attachments || [])];
    (async () => {
      const entries = await Promise.all(
        files.map(async (f) => {
          try {
            const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: f.file_uri });
            return [f.file_uri, signed_url];
          } catch {
            return [f.file_uri, ""];
          }
        }),
      );
      if (!cancelled) setUrls(Object.fromEntries(entries));
    })();
    return () => { cancelled = true; };
  }, [open, record]);

  if (!record) return null;
  const kindLabel = certKindLabel(record.kind);
  const tpl = CERT_TEMPLATES[record.template] || CERT_TEMPLATES.classic;
  const design = record.design_url || designs[record.kind] || "";
  const logo = record.logo_url || identity.logo_url || "";
  const blocks = (record.content_blocks || []).filter((b) => (b.text || "").trim());
  const fields = record.fields || [];
  const signatures = record.signatures || [];
  const stamps = record.stamps || [];
  const attachments = record.attachments || [];

  const print = () => {
    const w = window.open("", "_blank", "width=1000,height=760");
    if (!w) return;
    const p = tpl.print;
    const bandText = ["modern", "minimal"].includes(record.template) ? p.accent : "#ffffff";
    const abs = (x, y, extra = "") => `left:${x}%;top:${y}%;transform:translate(-50%,-50%);${extra}`;

    const stampsHtml = stamps
      .map((s, i) => ({ ...stampPosition(s, i), src: urls[s.file_uri] }))
      .filter((s) => s.src)
      .map((s) => `<div style="position:absolute;${abs(s.x, s.y)}"><img src="${esc(s.src)}" style="height:86px;width:86px;object-fit:contain" /></div>`)
      .join("");

    const signaturesHtml = signatures
      .map((s, i) => ({ ...signaturePosition(s, i, signatures.length), name: s.name, role: s.role }))
      .map(
        (s) =>
          `<div style="position:absolute;${abs(s.x, s.y, "min-width:150px")}"><div style="border-top:1px solid ${p.accent};padding-top:5px;text-align:center;font-size:13px">${esc(s.name)}${s.role ? `<div style="color:#52646f;font-size:11px">${esc(s.role)}</div>` : ""}</div></div>`,
      )
      .join("");

    const blocksHtml = blocks
      .map((b, i) => ({ ...blockPosition(b, i), width: b.w || 70, b }))
      .map(
        ({ x, y, width, b }) =>
          `<div style="position:absolute;${abs(x, y, `width:${width}%`)};font-family:'${esc(b.font || "Tajawal")}',sans-serif;font-size:${Number(b.size) || 16}px;text-align:${b.align || "center"};font-weight:${b.bold ? 700 : 400};color:${esc(b.color || "#11222c")};white-space:pre-line;line-height:1.8">${esc(fillCertificateText(b.text, record))}</div>`,
      )
      .join("");

    const fieldsHtml = fields.length
      ? `<div style="position:absolute;${abs(50, 82, "width:64%")};font-size:14px">${fields
          .map(
            (f) =>
              `<div style="display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #e5e7eb;padding:3px 0"><span style="color:${p.accent};font-weight:700">${esc(f.label)}</span><span>${esc(f.value)}</span></div>`,
          )
          .join("")}</div>`
      : "";

    const centerHtml = blocks.length
      ? ""
      : `<div style="position:absolute;${abs(50, 33, "width:78%;text-align:center")}">
          <div style="color:${p.accent};font-size:22px;font-weight:700">المقارئ الإلكترونية بمعهد الإمام ابن الجزري للإقراء والإجازة بالسند</div>
          <div style="color:#52646f;font-size:13px;margin:4px 0 16px">التابع لمؤسسة الخليل التنموية</div>
          <div style="color:${p.accent};font-size:30px;font-weight:700">${esc(record.title)}</div>
        </div>
        ${record.grade ? `<div style="position:absolute;${abs(50, 57, "width:60%;text-align:center;font-size:15px;color:#52646f")}">التقدير: ${esc(record.grade)}</div>` : ""}
        ${record.sanad ? `<div style="position:absolute;${abs(50, 73, "width:72%;text-align:justify;line-height:2;font-size:15px;color:#33424b;white-space:pre-line")}">${esc(record.sanad)}</div>` : ""}`;

    const sn = metaPosition(record.layout, "student_name");
    const teacher = metaPosition(record.layout, "issued_by");
    const dateAt = metaPosition(record.layout, "issued_date");
    const serialAt = metaPosition(record.layout, "serial");
    const periodAt = metaPosition(record.layout, "period");
    const periodText = certPeriodText(record);
    const periodHtml =
      record.show_period !== false && periodText
        ? `<div style="position:absolute;${abs(periodAt.x, periodAt.y, "width:62%;text-align:center")};font-size:${record.period_size || 14}px;line-height:1.9">${esc(periodText)}</div>`
        : "";
    const programAt = metaPosition(record.layout, "program");
    const programHtml =
      record.show_program !== false && String(record.program_name || "").trim()
        ? `<div style="position:absolute;${abs(programAt.x, programAt.y, "width:62%;text-align:center")};font-size:16px;line-height:1.9">${esc(record.program_name)}</div>`
        : "";

    const percentageAt = metaPosition(record.layout, "percentage");
    const percentageHtml = String(record.percentage || "").trim()
      ? `<div style="position:absolute;${abs(percentageAt.x, percentageAt.y, "width:62%;text-align:center")};font-size:16px">النسبة: ${esc(record.percentage)}</div>`
      : "";
    const studentNameHtml = record.show_student !== false && record.student_name
      ? `<div style="position:absolute;${abs(sn.x, sn.y)};font-family:'${esc(record.student_font || "Amiri")}',serif;font-size:${record.student_size || 30}px;color:${esc(record.student_color || p.text)};white-space:nowrap">${esc(record.student_name)}${record.recipient_title ? `<div style="font-family:'IBM Plex Sans Arabic',sans-serif;font-size:14px;color:#52646f">${esc(record.recipient_title)}</div>` : ""}</div>`
      : "";
    const teacherHtml = record.show_issued_by !== false && record.issued_by
      ? `<div style="position:absolute;${abs(teacher.x, teacher.y)};text-align:center;font-size:${record.issued_by_size || 12}px">${record.issued_by_title ? `<div style="font-size:${record.issued_by_title_size || 10}px;color:#52646f">${esc(record.issued_by_title)}</div>` : ""}${esc(record.issued_by)}</div>`
      : "";
    const dateHtml = record.issued_date
      ? `<div style="position:absolute;${abs(dateAt.x, dateAt.y)};font-size:12px;color:#52646f;white-space:nowrap">حرر في ${esc(record.issued_date.replaceAll("-", "/"))}</div>`
      : "";
    const serialHtml = record.serial
      ? `<div style="position:absolute;${abs(serialAt.x, serialAt.y)};font-size:11px;color:#52646f">${esc(record.serial)}</div>`
      : "";
    const logoAt = metaPosition(record.layout, "logo");
    const logoHtml =
      logo && record.show_logo !== false
        ? `<div style="position:absolute;${abs(logoAt.x, logoAt.y)}"><img src="${esc(logo)}" style="height:${record.logo_size || 90}px;width:auto;object-fit:contain" /></div>`
        : "";
    const metaHtml = periodHtml + programHtml + percentageHtml + studentNameHtml + teacherHtml + dateHtml + serialHtml;

    const page = `<div class="page${design ? " design" : ""}" ${design ? `style="background-image:url('${esc(design)}')"` : ""}>
      ${design ? "" : `<div class="band" style="background:${p.band};color:${bandText}">${esc(kindLabel)}</div>`}
      ${logoHtml}
      ${centerHtml}
      ${fieldsHtml}
      ${blocksHtml}
      ${stampsHtml}
      ${signaturesHtml}
      ${metaHtml}
    </div>`;

    w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${esc(record.title)}</title>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600&family=Tajawal:wght@500;700;800&family=Amiri:wght@400;700&family=Aref+Ruqaa:wght@400;700&family=Reem+Kufi:wght@400;700&display=swap">
      <style>@page{size:A4 landscape;margin:8mm}body{font-family:"Tajawal","IBM Plex Sans Arabic",Arial,sans-serif;background:#f5f8f9;margin:0;padding:10px;color:${p.text}}
      .page{position:relative;width:277mm;height:190mm;margin:0 auto;background:${p.bg};border:${p.border};border-radius:10px;overflow:hidden}
      .page.design{border:0;background-size:cover;background-position:center}
      .band{position:absolute;left:0;right:0;top:0;text-align:center;font-size:12px;font-weight:700;padding:6px}</style></head><body>
      ${page}</body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  const download = async () => {
    if (!captureRef.current) return;
    setBusy(true);
    try {
      const canvas = await html2canvas(captureRef.current, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const ratio = Math.min((pageW - 48) / canvas.width, (pageH - 48) / canvas.height);
      const w = canvas.width * ratio;
      const h = canvas.height * ratio;
      pdf.addImage(img, "PNG", (pageW - w) / 2, (pageH - h) / 2, w, h);
      pdf.save(`${(record.serial || "certificate").replace(/[^\w\-]/g, "")}.pdf`);
      toast.success("تم تحميل الشهادة");
    } catch {
      toast.error("تعذّر إنشاء الملف، جرّبي الطباعة");
    }
    setBusy(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader><DialogTitle>{kindLabel}</DialogTitle></DialogHeader>

        <div className="rounded-xl bg-white">
          <CertificateArtboard record={record} design={design} logo={logo} urls={urls} />
        </div>

        {/* نسخة بحجم A4 الحقيقي تُستخدم لتوليد ملف PDF بدقة عالية */}
        <div ref={captureRef} aria-hidden className="pointer-events-none fixed left-[-20000px] top-0 w-[1123px] bg-white">
          <CertificateArtboard record={record} design={design} logo={logo} urls={urls} />
        </div>

        {attachments.length > 0 && (
          <div className="space-y-1">
            <p className="text-sm font-medium">ملفات مرفقة</p>
            {attachments.map((a, i) => (
              <a key={i} href={urls[a.file_uri] || "#"} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-lg bg-secondary/60 px-3 py-2 text-xs text-primary">
                <Paperclip className="h-3.5 w-3.5" />{a.name || "ملف"}
              </a>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="flex-1 border-primary/30 text-primary" onClick={print}><Printer className="ml-2 h-4 w-4" />طباعة الشهادة</Button>
          <Button className="flex-1" onClick={download} disabled={busy}>
            <Download className="ml-2 h-4 w-4" />{busy ? "جارٍ التحميل..." : "تحميل PDF"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}