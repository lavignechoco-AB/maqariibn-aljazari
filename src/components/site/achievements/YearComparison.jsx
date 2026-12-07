import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Counter from "@/components/site/achievements/Counter";
import { useLang } from "@/lib/i18n";

const COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--chart-4))", "hsl(var(--chart-2))"];

export default function YearComparison({ years }) {
  const { t } = useLang();
  const data = years.map((y) => ({ name: y.year, value: Number(y.beneficiaries) || 0 }));
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {years.map((y, i) => (
        <div key={y.id} className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm">
          <span className="pointer-events-none absolute -left-4 -top-6 font-heading text-8xl font-extrabold text-primary/5">{y.year.replace("هـ", "")}</span>
          <p className="text-xs font-medium text-muted-foreground">{t("ach_year_label")}</p>
          <h3 className="font-heading text-2xl font-bold text-primary">{y.year}</h3>
          <div className="mt-3 flex items-end gap-2">
            <span className="font-heading text-5xl font-extrabold leading-none text-primary"><Counter value={Number(y.beneficiaries) || 0} /></span>
            <span className="pb-1 text-sm text-muted-foreground">{t("ach_beneficiary")}</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl bg-secondary/50 py-2">
              <p className="font-heading text-xl font-bold text-accent">{y.programs_count || 0}</p>
              <p className="text-xs text-muted-foreground">{t("ach_programs_short")}</p>
            </div>
            <div className="rounded-xl bg-secondary/50 py-2">
              <p className="font-heading text-xl font-bold text-accent">{y.teachers_count || 0}</p>
              <p className="text-xs text-muted-foreground">{t("ach_teachers_short")}</p>
            </div>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full transition-all" style={{ width: `${((Number(y.beneficiaries) || 0) / max) * 100}%`, backgroundColor: COLORS[i % COLORS.length] }} />
          </div>
        </div>
      ))}

      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm lg:col-span-2">
        <h3 className="font-heading text-lg font-bold text-primary">{t("ach_compare_total")}</h3>
        <div className="mt-3 h-56 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 16, bottom: 8 }}>
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis type="category" dataKey="name" width={70} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip formatter={(v) => [`${v} مستفيدة`, ""]} contentStyle={{ direction: "rtl", fontFamily: "inherit", borderRadius: 8, borderColor: "hsl(var(--border))" }} />
              <Bar dataKey="value" radius={[0, 8, 8, 0]} maxBarSize={34}>
                {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}