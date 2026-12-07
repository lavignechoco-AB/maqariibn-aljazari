import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Quote, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLang } from "@/lib/i18n";
import useIdentity from "@/hooks/useIdentity";
import Logo from "@/components/site/Logo";
import { Image } from "@/components/ui/image";
import StatCards from "@/components/site/achievements/StatCards";
import YearDistribution from "@/components/site/achievements/YearDistribution";
import YearComparison from "@/components/site/achievements/YearComparison";

export const Route = createFileRoute("/_site/achievements")({
  head: () => ({
    meta: [
      { title: "إنجازات المعهد | المقارئ الإلكترونية بمعهد الإمام ابن الجزري" },
      { name: "description", content: "إنجازات المقارئ الإلكترونية بمعهد الإمام ابن الجزري لعامي 1446هـ و1447هـ: المستفيدات والبرامج والمعلمات." },
    ],
  }),
  component: AchievementsPage,
});

function AchievementsPage() {
  const { t } = useLang();
  const { identity } = useIdentity();
  const [years, setYears] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.AchievementYear.list("order", 50)
      .then((rows) => {
        setYears(rows);
        setActive(rows[0]?.id || null);
      })
      .catch(() => setYears([]))
      .finally(() => setLoading(false));
  }, []);

  const selected = years.find((y) => y.id === active) || years[0];

  return (
    <div className="bg-gradient-to-b from-secondary/40 via-background to-background">
      <section className="relative overflow-hidden bg-gradient-to-bl from-primary via-primary to-accent text-primary-foreground">
        <div className="pointer-events-none absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-32 left-0 h-80 w-80 rounded-full bg-black/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-4 py-14 text-center sm:px-5 sm:py-20">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-white/95 p-2 shadow-lg">
            <Logo identity={identity} className="h-full" />
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />{t("ach_badge")}
          </span>
          <h1 className="mt-4 font-heading text-4xl font-extrabold tracking-tight sm:text-5xl">{t("ach_title")}</h1>
          <div className="mx-auto mt-4 flex items-center justify-center gap-2">
            <span className="h-px w-12 bg-white/40" />
            <span className="h-1.5 w-1.5 rotate-45 bg-white/70" />
            <span className="h-px w-12 bg-white/40" />
          </div>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-loose text-primary-foreground/85 sm:text-base">
            {t("ach_subtitle")}
          </p>
        </div>
      </section>

      <div className="mx-auto -mt-8 max-w-5xl px-4 pb-14 sm:px-5">
        {loading ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground shadow-sm">{t("ach_loading")}</div>
        ) : years.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground shadow-sm">{t("ach_empty")}</div>
        ) : (
          <>
            <div className="mx-auto flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-2xl border border-border bg-card p-1.5 shadow-md">
              {years.map((y) => (
                <button
                  key={y.id}
                  onClick={() => setActive(y.id)}
                  className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${active === y.id ? "bg-primary text-primary-foreground shadow" : "text-foreground/70 hover:bg-secondary"}`}
                >
                  {y.year}
                </button>
              ))}
            </div>

            {selected && (
              <motion.div key={selected.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="mt-7 space-y-5">
                {selected.intro && (
                  <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-7">
                    <Quote className="absolute left-4 top-4 h-10 w-10 text-primary/10" />
                    <h2 className="font-heading text-lg font-bold text-primary">{t("ach_intro")}</h2>
                    <p className="mt-3 text-sm leading-loose text-foreground/85 sm:text-base">{selected.intro}</p>
                  </div>
                )}

                <StatCards year={selected} />

                <div className="grid gap-5 lg:grid-cols-5">
                  <div className="lg:col-span-3"><YearDistribution year={selected} /></div>
                  <div className="lg:col-span-2 space-y-5">
                    {selected.image_url && (
                      <div className="overflow-hidden rounded-2xl border border-border shadow-sm">
                        <Image src={selected.image_url} alt={`إنجازات ${selected.year}`} className="h-44 w-full" />
                      </div>
                    )}
                    {selected.closing && (
                      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-bl from-primary to-accent p-6 text-primary-foreground shadow-sm">
                        <span className="pointer-events-none absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)", backgroundSize: "18px 18px" }} />
                        <h3 className="relative font-heading text-base font-bold">{t("ach_closing")}</h3>
                        <p className="relative mt-2 text-sm leading-loose text-primary-foreground/90">{selected.closing}</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            <div className="mt-12">
              <div className="mb-5 text-center">
                <h2 className="font-heading text-2xl font-bold text-primary sm:text-3xl">{t("ach_comparison")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t("ach_comparison_sub")}</p>
              </div>
              <YearComparison years={years} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}