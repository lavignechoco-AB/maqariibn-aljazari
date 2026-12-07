const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

// Positions are percentages of the certificate page (center of the element).
export const clampPosition = (x, y) => ({
  x: Math.min(97, Math.max(3, Number(x) || 50)),
  y: Math.min(96, Math.max(4, Number(y) || 50)),
});

export const blockPosition = (block = {}, index = 0) => ({
  x: num(block.x) ?? 50,
  y: num(block.y) ?? 30 + index * 9,
});

export const signaturePosition = (row = {}, index = 0, total = 1) => ({
  x: num(row.x) ?? (total > 1 ? 20 + (index * 60) / (total - 1) : 50),
  y: num(row.y) ?? 88,
});

export const stampPosition = (row = {}, index = 0) => ({
  x: num(row.x) ?? 82,
  y: num(row.y) ?? 72 + index * 8,
});

const META_DEFAULTS = {
  logo: { x: 50, y: 13 },
  student_name: { x: 50, y: 55 },
  issued_by: { x: 18, y: 92 },
  issued_date: { x: 50, y: 92 },
  period: { x: 50, y: 64 },
  program: { x: 50, y: 70 },
  percentage: { x: 50, y: 60 },
  serial: { x: 50, y: 97 },
};

export const META_KEYS = Object.keys(META_DEFAULTS);

export const metaPosition = (layout = {}, key) => {
  const row = layout?.[key] || {};
  const fallback = META_DEFAULTS[key] || { x: 50, y: 94 };
  return { x: num(row.x) ?? fallback.x, y: num(row.y) ?? fallback.y };
};