import { createFileRoute } from "@tanstack/react-router";
import useIdentity from "@/hooks/useIdentity";
import Logo from "@/components/site/Logo";
import VisionMissionSection from "@/components/site/VisionMissionSection";
import GoalsSection from "@/components/site/GoalsSection";
import ProgramsSection from "@/components/site/ProgramsSection";
import AchievementsSection from "@/components/site/AchievementsSection";
import TelegramLink from "@/components/site/TelegramLink";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_site/about")({
  head: () => ({ meta: [{ title: "عن المعهد" }] }),
  component: About,
});

function About() {
  const { identity, programs } = useIdentity();
  const { t } = useLang();
  return (
    <>
      <section className="bg-primary py-12 text-center text-primary-foreground sm:py-16">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-4 sm:px-5">
          <div className="rounded-3xl bg-white p-4 sm:p-5"><Logo identity={identity} className="h-20 sm:h-24" /></div>
          <h1 className="font-heading text-3xl font-extrabold sm:text-4xl">عن المعهد</h1>
          <p className="leading-loose text-primary-foreground/80">{identity.intro}</p>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-8 sm:px-5">
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:flex-row sm:justify-between sm:text-right">
          <div>
            <h2 className="font-heading text-lg font-bold text-primary">{t("telegram")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("telegram_note")}</p>
          </div>
          <TelegramLink label={t("telegram_follow")} />
        </div>
      </section>
      <VisionMissionSection identity={identity} />
      <GoalsSection identity={identity} />
      <ProgramsSection programs={programs} full />
      <AchievementsSection identity={identity} full />
    </>
  );
}