import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useLang } from "@/lib/i18n";

const COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--chart-4))", "hsl(var(--chart-2))", "hsl(var(--chart-3))"];

export default function YearDistribution({ year }) {
  const { t } = useLang();
  const data = (year.programs || []).map((p) => ({ name: p.name, value: Number(p.beneficiaries) || 0 }));
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="border-b border-border bg-secondary/40 px-5 py-3">
        <h3 className="font-heading text-lg font-bold text-primary">{t("ach_distribution")}</h3>
      </div>

      {data.length === 0 ? (
        <p className="p-5 text-sm text-muted-foreground">{t("ach_no_programs")}</p>
      ) : (
        <div className="grid items-center gap-4 p-5 md:grid-cols-2">
          <div className="relative h-64 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="88%" paddingAngle={3} stroke="none">
                  {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => [`${v} مستفيدة`, ""]} contentStyle={{ direction: "rtl", fontFamily: "inherit", borderRadius: 8, borderColor: "hsl(var(--border))" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-heading text-3xl font-extrabold text-primary">{total}</span>
              <span className="text-xs text-muted-foreground">{t("ach_beneficiary")}</span>
            </div>
          </div>

          <ul className="space-y-2">
            {data.map((p, i) => (
              <li key={p.name} className="flex items-center justify-between gap-3 rounded-xl bg-secondary/40 px-3 py-2 text-sm">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  {p.name}
                </span>
                <span className="shrink-0 font-bold text-primary">
                  {p.value}
                  <span className="mr-1 text-xs font-normal text-muted-foreground">({total ? Math.round((p.value / total) * 100) : 0}%)</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}