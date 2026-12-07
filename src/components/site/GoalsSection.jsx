import { useLang } from "@/lib/i18n";

export default function GoalsSection({ identity }) {
  const { t } = useLang();
  return (
    <section className="bg-secondary py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-5">
        <h2 className="font-heading text-2xl font-bold text-primary sm:text-3xl">{t("goals_title")}</h2>
        <div className="mt-6 grid gap-4 sm:mt-8 md:grid-cols-2">
          {identity.goals.map((g, i) => (
            <div key={i} className="flex gap-4 rounded-2xl bg-card p-6 shadow-sm">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent font-heading font-bold text-accent-foreground">{i + 1}</span>
              <p className="leading-loose">{g}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}