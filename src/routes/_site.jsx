import { createFileRoute, Outlet } from "@tanstack/react-router";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { LanguageProvider, useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_site")({
  component: () => (
    <LanguageProvider>
      <SiteShell />
    </LanguageProvider>
  ),
});

function SiteShell() {
  const { dir } = useLang();
  return (
    <div className="min-h-screen" dir={dir}>
      <SiteHeader />
      <main><Outlet /></main>
      <SiteFooter />
    </div>
  );
}