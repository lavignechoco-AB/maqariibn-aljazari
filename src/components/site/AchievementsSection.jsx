import { Link } from "@tanstack/react-router";
import { useLang } from "@/lib/i18n";

export default function AchievementsSection({ identity, full = false }) {
  const { t } = useLang();
  const paras = full ? identity.achievements : identity.achievements.slice(0, 1);
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-5 sm:py-16">
      <h2 className="font-heading text-2xl font-bold text-primary sm:text-3xl">{t("ach_title")}</h2>
      <div className="mt-6 space-y-4 border-r-4 border-accent pr-4 leading-loose sm:pr-6">
        {paras.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      {!full && <Link to="/achievements" className="mt-6 inline-block font-medium text-primary underline underline-offset-4">{t("ach_more")}</Link>}
    </section>
  );
}