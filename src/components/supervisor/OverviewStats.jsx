import { BookOpen, Clock, GraduationCap, Users } from "lucide-react";

const CARD = "rounded-2xl border border-border bg-card p-4 shadow-sm";

function Stat({ Icon, label, value, tone }) {
  return (
    <div className={CARD}>
      <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-4 w-4" />
      </span>
      <p className="mt-3 font-heading text-2xl font-bold text-foreground">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

export default function OverviewStats({ totals }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat Icon={BookOpen} label="دورات مفتوحة" value={totals.open_courses} tone="bg-primary/10 text-primary" />
      <Stat Icon={Users} label="طالبات معتمدات" value={totals.approved} tone="bg-accent/10 text-accent" />
      <Stat Icon={Clock} label="بانتظار الاعتماد" value={totals.pending} tone="bg-chart-4/15 text-chart-4" />
      <Stat Icon={GraduationCap} label="إجمالي الدورات" value={totals.courses} tone="bg-secondary text-primary" />
    </div>
  );
}