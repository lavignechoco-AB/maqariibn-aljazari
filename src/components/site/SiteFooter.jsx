import { Link } from "@tanstack/react-router";
import useIdentity from "@/hooks/useIdentity";
import { useLang } from "@/lib/i18n";
import TelegramLink from "@/components/site/TelegramLink";

export default function SiteFooter() {
  const { identity } = useIdentity();
  const { t } = useLang();
  return (
    <footer className="mt-16 bg-primary px-4 py-10 text-center text-primary-foreground sm:mt-24">
      <p className="font-heading text-lg font-bold">{identity.name}</p>
      <p className="mt-2 text-sm opacity-70">{identity.vision}</p>
      <nav className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
        <Link to="/announcements" className="opacity-80 hover:opacity-100">{t("nav_announcements")}</Link>
        <Link to="/course-ads" className="opacity-80 hover:opacity-100">{t("nav_courses")}</Link>
        <Link to="/achievements" className="opacity-80 hover:opacity-100">{t("footer_achievements")}</Link>
        <Link to="/verify" className="opacity-80 hover:opacity-100">{t("footer_verify")}</Link>
        <Link to="/join" className="opacity-80 hover:opacity-100">{t("footer_join")}</Link>
        <Link to="/volunteer" className="opacity-80 hover:opacity-100">{t("nav_volunteer")}</Link>
      </nav>
      <div className="mt-5 flex justify-center">
        <TelegramLink variant="ghost" label={t("telegram")} />
      </div>
    </footer>
  );
}