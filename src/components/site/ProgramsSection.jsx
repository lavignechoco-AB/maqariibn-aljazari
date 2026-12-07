import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { useLang } from "@/lib/i18n";

export default function ProgramsSection({ programs, full = false }) {
  const { t } = useLang();
  return (
    <section id="programs" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-5 sm:py-16">
      <h2 className="font-heading text-2xl font-bold text-primary sm:text-3xl">{t("programs_title")}</h2>
      <div className={`mt-6 grid gap-5 sm:mt-8 sm:gap-6 ${full ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4"}`}>
        {programs.map((p, i) => (
          <article key={p.id || i} className="group overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-shadow hover:shadow-xl">
            {p.image_url && <Image src={p.image_url} alt={p.title} className="h-40 w-full transition-transform duration-500 group-hover:scale-105 sm:h-48" />}
            <div className="p-6">
              <h3 className="font-heading text-lg font-bold leading-snug text-primary">{p.title}</h3>
              <p className={`mt-3 text-sm leading-loose text-muted-foreground ${full ? "" : "line-clamp-5"}`}>{p.description}</p>
            </div>
          </article>
        ))}
      </div>
      {!full && <div className="mt-8 text-center"><Link to="/about" className="font-medium text-primary underline underline-offset-4">{t("programs_more")}</Link></div>}
    </section>
  );
}