import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Megaphone, Pin } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLang } from "@/lib/i18n";
import { Image } from "@/components/ui/image";
import TelegramLink from "@/components/site/TelegramLink";

export const Route = createFileRoute("/_site/announcements")({
  head: () => ({
    meta: [
      { title: "الإعلانات | المقارئ الإلكترونية بمعهد الإمام ابن الجزري" },
      { name: "description", content: "إعلانات وأخبار ودورات المقارئ الإلكترونية بمعهد الإمام ابن الجزري للإقراء والإجازة بالسند." },
    ],
  }),
  component: AnnouncementsPage,
});

function AnnouncementsPage() {
  const { t, lang } = useLang();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Announcement.list("-created_date", 50)
      .then((list) => {
        const items = (list.items || list).filter((a) => a.published !== false);
        items.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
        setRows(items);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);

  const locale = lang === "ar" ? "ar-SA" : lang === "fr" ? "fr-FR" : "en-US";

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-bl from-primary via-primary to-accent text-primary-foreground">
        <div className="pointer-events-none absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div className="relative mx-auto max-w-5xl px-4 py-12 text-center sm:px-5 sm:py-16">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><Megaphone className="h-7 w-7" /></span>
          <h1 className="mt-4 font-heading text-3xl font-bold sm:text-4xl">{t("ann_title")}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/85 sm:text-base">{t("ann_subtitle")}</p>
          <div className="mt-5 flex flex-col items-center gap-2">
            <TelegramLink variant="ghost" label={t("telegram")} />
            <p className="text-xs text-primary-foreground/70">{t("telegram_note")}</p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-5">
        {loading ? (
          <p className="text-center text-sm text-muted-foreground">{t("ann_loading")}</p>
        ) : rows.length === 0 ? (
          <p className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">{t("ann_empty")}</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {rows.map((a) => (
              <article key={a.id} className={`overflow-hidden rounded-2xl border bg-card shadow-sm ${a.pinned ? "border-accent/50" : "border-border"}`}>
                {a.image_url && <Image src={a.image_url} alt={a.title} className="h-44 w-full" />}
                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">{t(`ann_cat_${a.category || "general"}`)}</span>
                    {a.pinned && <span className="flex items-center gap-1 rounded-full bg-accent/15 px-3 py-0.5 text-xs font-medium text-accent"><Pin className="h-3 w-3" />{t("ann_pinned")}</span>}
                    {a.date && <span className="text-xs text-muted-foreground">{new Date(a.date).toLocaleDateString(locale)}</span>}
                  </div>
                  <h2 className="mt-3 font-heading text-lg font-bold leading-snug text-primary">{a.title}</h2>
                  {a.body && <p className="mt-2 whitespace-pre-line text-sm leading-loose text-foreground/80">{a.body}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}