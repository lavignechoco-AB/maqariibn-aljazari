export const AD_CATEGORIES = [
  { value: "hifz", label: "دورات الحفظ والتلاوة" },
  { value: "mutoon", label: "دورات المتون العلمية" },
  { value: "qiraat", label: "دورات القراءات والإجازات" },
  { value: "programs", label: "البرامج والفعاليات" },
  { value: "admission", label: "التسجيل والقبول" },
  { value: "results", label: "نتائج البرامج والأنشطة" },
];

export const AD_CATEGORY_LABEL = Object.fromEntries(AD_CATEGORIES.map((c) => [c.value, c.label]));

export const AD_STATUS = {
  draft: { label: "مسودة", cls: "bg-muted text-muted-foreground" },
  pending: { label: "بانتظار الاعتماد", cls: "bg-chart-4/15 text-chart-4" },
  reviewing: { label: "تحت المراجعة", cls: "bg-primary/10 text-primary" },
  approved: { label: "معتمد", cls: "bg-accent/15 text-accent" },
  rejected: { label: "مرفوض", cls: "bg-destructive/10 text-destructive" },
  published: { label: "منشور", cls: "bg-accent text-accent-foreground" },
  ended: { label: "منتهي", cls: "bg-secondary text-muted-foreground" },
};

export const AD_FILTERS = [
  { value: "all", label: "الكل" },
  { value: "draft", label: "المسودات" },
  { value: "pending", label: "بانتظار الاعتماد" },
  { value: "reviewing", label: "تحت المراجعة" },
  { value: "approved", label: "المعتمدة" },
  { value: "rejected", label: "المرفوضة" },
  { value: "published", label: "المنشورة" },
  { value: "ended", label: "المنتهية" },
];