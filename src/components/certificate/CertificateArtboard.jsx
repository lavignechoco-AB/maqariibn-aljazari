import { useEffect, useRef, useState } from "react";
import { CERT_TEMPLATES, certBlockStyle, certKindLabel, certPeriodText, fillCertificateText } from "@/lib/certificateTemplates";
import { blockPosition, clampPosition, metaPosition, signaturePosition, stampPosition } from "@/lib/certificateLayout";

const PAGE_W = 1123;
const PAGE_H = 794;

export default function CertificateArtboard({ record, design, logo = "", urls = {}, interactive = false, onChange }) {
  const tpl = CERT_TEMPLATES[record.template] || CERT_TEMPLATES.classic;
  const blocks = (record.content_blocks || []).filter((b) => (b.text || "").trim());
  const periodText = certPeriodText(record);
  const fields = record.fields || [];
  const signatures = record.signatures || [];
  const stamps = record.stamps || [];
  const boxRef = useRef(null);
  const dragRef = useRef(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = width ? width / PAGE_W : 0.4;

  const startDrag = (e, kind, index, pos) => {
    if (!interactive || !onChange || !boxRef.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const rect = boxRef.current.getBoundingClientRect();
    dragRef.current = { kind, index, startX: e.clientX, startY: e.clientY, w: rect.width, h: rect.height, orig: pos };
  };

  const moveDrag = (e) => {
    const d = dragRef.current;
    if (!d) return;
    onChange(
      d.kind,
      d.index,
      clampPosition(d.orig.x + ((e.clientX - d.startX) / d.w) * 100, d.orig.y + ((e.clientY - d.startY) / d.h) * 100),
    );
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const itemProps = (kind, index, pos, extraClass = "", extraStyle = {}) => ({
    className: `absolute ${interactive ? "cursor-grab touch-none rounded-sm outline-dashed outline-1 outline-offset-4 outline-primary/25 hover:outline-primary/70 active:cursor-grabbing" : ""} ${extraClass}`,
    style: { left: `${pos.x}%`, top: `${pos.y}%`, transform: "translate(-50%, -50%)", ...extraStyle },
    onPointerDown: (e) => startDrag(e, kind, index, pos),
    onPointerMove: moveDrag,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
  });

  return (
    <div
      ref={boxRef}
      className="relative w-full overflow-hidden rounded-xl border border-border bg-white"
      style={{ aspectRatio: `${PAGE_W} / ${PAGE_H}` }}
    >
      <div className="absolute inset-0 origin-top-right" style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${scale})` }}>
        {design ? (
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${design})` }} />
        ) : (
          <div className={`absolute inset-0 ${tpl.card}`} />
        )}

        {!design && (
          <div className={`absolute inset-x-0 top-0 py-2 text-center text-[13px] font-bold ${tpl.band}`}>
            {certKindLabel(record.kind)}
          </div>
        )}

        {blocks.length === 0 && (
          <>
            <div className="absolute w-[78%] -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: "50%", top: "33%" }}>
              <p className={`font-heading text-[22px] font-bold ${tpl.heading}`}>
                المقارئ الإلكترونية بمعهد الإمام ابن الجزري للإقراء والإجازة بالسند
              </p>
              <p className="mt-1 text-[13px] text-muted-foreground">التابع لمؤسسة الخليل التنموية</p>
              <p className={`mt-4 font-heading text-[30px] font-bold ${tpl.heading}`}>{record.title || "عنوان الشهادة"}</p>
            </div>

            {record.grade && (
              <div className="absolute w-[60%] -translate-x-1/2 -translate-y-1/2 text-center text-[15px] text-muted-foreground" style={{ left: "50%", top: "57%" }}>
                <p>التقدير: {record.grade}</p>
              </div>
            )}

            {record.sanad && (
              <div className="absolute w-[72%] -translate-x-1/2 -translate-y-1/2 text-right text-[15px] leading-loose text-muted-foreground" style={{ left: "50%", top: "73%" }}>
                <p className="whitespace-pre-line">{record.sanad}</p>
              </div>
            )}
          </>
        )}

        {fields.length > 0 && (
          <div className="absolute w-[64%] -translate-x-1/2 -translate-y-1/2" style={{ left: "50%", top: "82%" }}>
            <dl className="space-y-1 text-right text-[14px]">
              {fields.map((f, i) => (
                <div key={i} className="flex justify-between gap-3 border-b border-border/60 pb-1">
                  <dt className="font-medium text-muted-foreground">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {blocks.map((b, i) => (
          <div key={`block-${i}`} {...itemProps("content_blocks", i, blockPosition(b, i), "", { width: `${b.w || 70}%` })}>
            <p className="whitespace-pre-line leading-relaxed" style={certBlockStyle(b)}>
              {fillCertificateText(b.text, record)}
            </p>
          </div>
        ))}

        {record.show_period !== false && periodText && (
          <div {...itemProps("layout", "period", metaPosition(record.layout, "period"), "max-w-[700px] text-center")}>
            <p className="leading-relaxed" style={{ fontSize: `${record.period_size || 14}px` }}>
              {periodText}
            </p>
          </div>
        )}

        {record.show_program !== false && (record.program_name || "").trim() && (
          <div {...itemProps("layout", "program", metaPosition(record.layout, "program"), "max-w-[700px] text-center")}>
            <p className="text-[16px] leading-relaxed">{record.program_name}</p>
          </div>
        )}

        {signatures.map((s, i) => (
          <div key={`sig-${i}`} {...itemProps("signatures", i, signaturePosition(s, i, signatures.length), "text-center")}>
            <div className="min-w-[150px] border-t border-primary/40 pt-1">
              <p className="text-[14px] font-medium">{s.name || "التوقيع"}</p>
              {s.role && <p className="text-[12px] text-muted-foreground">{s.role}</p>}
            </div>
          </div>
        ))}

        {stamps.map((s, i) => (
          <div key={`stamp-${i}`} {...itemProps("stamps", i, stampPosition(s, i))}>
            {urls[s.file_uri] ? (
              <img src={urls[s.file_uri]} alt="ختم" className="h-[86px] w-[86px] object-contain" />
            ) : (
              <div className="flex h-[86px] w-[86px] items-center justify-center rounded-full border border-dashed border-primary/40 text-[11px] text-muted-foreground">
                ختم
              </div>
            )}
          </div>
        ))}

        {logo && record.show_logo !== false && (
          <div {...itemProps("layout", "logo", metaPosition(record.layout, "logo"))}>
            <img
              src={logo}
              alt="شعار"
              style={{ height: `${record.logo_size || 90}px` }}
              className="w-auto object-contain"
            />
          </div>
        )}

        {record.show_student !== false && (record.student_name || interactive) && (
          <div {...itemProps("layout", "student_name", metaPosition(record.layout, "student_name"))}>
            <p
              className="whitespace-nowrap text-center"
              style={{
                fontFamily: `"${record.student_font || "Amiri"}", "Tajawal", "IBM Plex Sans Arabic", serif`,
                fontSize: `${record.student_size || 30}px`,
                color: record.student_color || undefined,
              }}
            >
              {record.student_name || "طالبة تجريبية"}
            </p>
            {record.recipient_title && (
              <p className="whitespace-nowrap text-center text-[14px] text-muted-foreground">{record.recipient_title}</p>
            )}
          </div>
        )}

        {String(record.percentage || "").trim() && (
          <div {...itemProps("layout", "percentage", metaPosition(record.layout, "percentage"), "max-w-[700px] text-center")}>
            <p className="text-[16px] leading-relaxed">النسبة: {record.percentage}</p>
          </div>
        )}

        {record.show_issued_by !== false && (
          <div {...itemProps("layout", "issued_by", metaPosition(record.layout, "issued_by"), "text-center")}>
            <p className="text-center" style={{ fontSize: `${record.issued_by_size || 12}px` }}>
              {record.issued_by_title && (
                <span className="block text-muted-foreground" style={{ fontSize: `${record.issued_by_title_size || 10}px` }}>
                  {record.issued_by_title}
                </span>
              )}
              {record.issued_by || (interactive ? "اسم المعلمة" : "")}
            </p>
          </div>
        )}

        <div {...itemProps("layout", "issued_date", metaPosition(record.layout, "issued_date"))}>
          <p className="whitespace-nowrap text-[12px] text-muted-foreground">
            {record.issued_date ? `حرر في ${record.issued_date.replaceAll("-", "/")}` : interactive ? "حرر في ......." : ""}
          </p>
        </div>

        <div {...itemProps("layout", "serial", metaPosition(record.layout, "serial"))}>
          <p className="whitespace-nowrap text-[11px] text-muted-foreground">{record.serial || ""}</p>
        </div>
      </div>
    </div>
  );
}