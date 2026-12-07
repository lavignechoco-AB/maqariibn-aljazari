export const CERT_TEMPLATES = {
  classic: {
    label: "كلاسيكي",
    card: "border-4 border-double border-primary bg-card",
    band: "bg-primary text-primary-foreground",
    heading: "text-primary",
    print: { accent: "#004f80", band: "#004f80", bg: "#ffffff", border: "double 5px #004f80", text: "#11222c" },
  },
  royal: {
    label: "ملكي",
    card: "border-4 border-accent bg-secondary/30",
    band: "bg-accent text-accent-foreground",
    heading: "text-accent",
    print: { accent: "#4a5b34", band: "#4a5b34", bg: "#fbf8ef", border: "solid 5px #b8934a", text: "#2b2b22" },
  },
  modern: {
    label: "عصري",
    card: "border border-primary/30 bg-card",
    band: "bg-primary/10 text-primary",
    heading: "text-primary",
    print: { accent: "#004f80", band: "#e8f0f7", bg: "#ffffff", border: "solid 1px #b9cddd", text: "#11222c" },
  },
  minimal: {
    label: "بسيط",
    card: "border border-border bg-card",
    band: "bg-secondary text-secondary-foreground",
    heading: "text-foreground",
    print: { accent: "#33424b", band: "#f1f4f6", bg: "#ffffff", border: "solid 1px #e5e7eb", text: "#11222c" },
  },
};

export const CERT_TEMPLATE_OPTIONS = Object.entries(CERT_TEMPLATES).map(([value, t]) => ({ value, label: t.label }));

export const CERT_KINDS = [
  { value: "ijazah", label: "إجازة بالسند" },
  { value: "attendance", label: "شهادة حضور" },
  { value: "passing", label: "شهادة اجتياز" },
  { value: "appreciation", label: "شهادة شكر وتقدير" },
  { value: "certificate", label: "شهادة عامة" },
];

export const certKindLabel = (kind) => CERT_KINDS.find((k) => k.value === kind)?.label || "شهادة";

// صفة المكرَّمة في شهادات الشكر والتقدير.
export const CERT_RECIPIENT_TITLES = ["طالبة", "معلمة", "مشرفة", "مديرة", "إدارية"];

export const CERT_FONTS = [
  { value: "Amiri", label: "أميري — نسخ تشكيلي" },
  { value: "Aref Ruqaa", label: "عارف رقعة — تشكيلي" },
  { value: "Reem Kufi", label: "ريم كوفي — هندسي" },
  { value: "Tajawal", label: "طجوال — عناوين" },
  { value: "IBM Plex Sans Arabic", label: "IBM Plex — نصوص" },
];

// Placeholders allowed inside the certificate body blocks.
export const CERT_TOKENS = ["student_name", "recipient_title", "title", "grade", "period", "period_intro", "period_from", "period_to", "sanad", "issued_date", "serial", "issued_by", "kind"];

// "والتي أقيمت في الفترة من ... إلى ..." — or the free-text period when no range is set.
export const certPeriodText = (record = {}) => {
  const intro = String(record.period_intro || "").trim();
  const from = String(record.period_from || "").trim();
  const to = String(record.period_to || "").trim();
  if (from || to) {
    return `${intro || "والتي أقيمت في الفترة من"} ${[from, to].filter(Boolean).join(" إلى ")}`.trim();
  }
  return String(record.period || intro || "").trim();
};

export const fillCertificateText = (text, record = {}) =>
  String(text || "").replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => {
    if (key === "kind") return certKindLabel(record.kind);
    const value = record[key];
    return value === undefined || value === null ? "" : String(value);
  });

export const certBlockStyle = (block = {}) => ({
  fontFamily: `"${block.font || "Tajawal"}", "IBM Plex Sans Arabic", sans-serif`,
  fontSize: `${Number(block.size) || 16}px`,
  textAlign: block.align || "center",
  fontWeight: block.bold ? 700 : 400,
  color: block.color || undefined,
});