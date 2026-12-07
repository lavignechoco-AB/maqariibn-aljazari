import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import Logo from "@/components/site/Logo";
import { useLang } from "@/lib/i18n";

export default function HeroSection({ identity }) {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 15% 20%, hsl(135 22% 45%) 0, transparent 42%), radial-gradient(circle at 85% 80%, hsl(203 80% 45%) 0, transparent 45%)" }} />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-14 text-center sm:px-5 sm:gap-8 sm:py-20 md:py-28">
        <div className="rounded-3xl bg-white p-4 shadow-2xl sm:p-6"><Logo identity={identity} className="h-24 sm:h-32 md:h-36" /></div>
        <h1 className="font-heading text-2xl font-extrabold leading-snug sm:text-3xl md:text-5xl">{identity.name}</h1>
        <p className="max-w-2xl text-base leading-loose text-primary-foreground/80 sm:text-lg">{identity.intro}</p>
        <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90"><Link to="/about">{t("hero_about")}</Link></Button>
          <Button asChild size="lg" variant="outline" className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><a href="#programs">{t("hero_programs")}</a></Button>
        </div>
      </div>
    </section>
  );
}