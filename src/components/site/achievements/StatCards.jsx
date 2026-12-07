import { motion } from "framer-motion";
import { BookOpen, GraduationCap, Users } from "lucide-react";
import Counter from "@/components/site/achievements/Counter";
import { useLang } from "@/lib/i18n";

const CARDS = [
  { key: "beneficiaries", label: "ach_beneficiary", Icon: Users, ring: "bg-primary/10 text-primary", bar: "from-primary to-primary/40" },
  { key: "programs_count", label: "ach_programs", Icon: BookOpen, ring: "bg-accent/15 text-accent", bar: "from-accent to-accent/40" },
  { key: "teachers_count", label: "ach_teachers", Icon: GraduationCap, ring: "bg-chart-4/15 text-chart-4", bar: "from-chart-4 to-chart-4/40" },
];

export default function StatCards({ year }) {
  const { t } = useLang();
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {CARDS.map(({ key, label, Icon, ring, bar }, i) => (
        <motion.div
          key={key}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08, duration: 0.4 }}
          className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-l ${bar}`} />
          <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${ring}`}><Icon className="h-5 w-5" /></span>
          <p className="mt-4 font-heading text-4xl font-extrabold tracking-tight text-primary">
            <Counter value={Number(year[key]) || 0} />
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{t(label)}</p>
        </motion.div>
      ))}
    </div>
  );
}