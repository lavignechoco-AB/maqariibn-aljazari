import { Award, GraduationCap, Users, UserCheck } from "lucide-react";

export default function ReportStats({ totals, certificates }) {
  const cards = [
    { label: "إجمالي الأعضاء", value: totals.members, hint: "طالبات ومعلمات ومشرفات", Icon: Users },
    { label: "الدورات", value: totals.courses, hint: `${totals.open_courses} دورة مفتوحة للتسجيل`, Icon: GraduationCap },
    { label: "التسجيلات المقبولة", value: totals.approved_enrollments, hint: `${totals.pending_enrollments} طلب قيد المراجعة`, Icon: UserCheck },
    { label: "الشهادات والإجازات", value: totals.certificates, hint: `${certificates.ijazah || 0} إجازة بالسند`, Icon: Award },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ label, value, hint, Icon }) => (
        <div key={label} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">{label}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
          </div>
          <p className="mt-2 font-heading text-3xl font-extrabold text-primary">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </div>
      ))}
    </div>
  );
}