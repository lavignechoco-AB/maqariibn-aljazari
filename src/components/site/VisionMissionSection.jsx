import { Eye, Compass } from "lucide-react";
import { useLang } from "@/lib/i18n";

function Card({ icon: Icon, title, text, tone, iconClass }) {
  return (
    <div className={`h-full rounded-3xl p-6 shadow-sm sm:p-8 ${tone}`}>
      <Icon className={`h-8 w-8 sm:h-9 sm:w-9 ${iconClass}`} />
      <h2 className="mt-4 font-heading text-xl font-bold sm:text-2xl">{title}</h2>
      <p className="mt-3 leading-loose opacity-90">{text}</p>
    </div>
  );
}

export default function VisionMissionSection({ identity }) {
  const { t } = useLang();
  return (
    <section className="mx-auto grid max-w-6xl gap-5 px-4 py-12 sm:gap-6 sm:px-5 sm:py-16 md:grid-cols-5">
      <div className="md:col-span-2">
        <Card icon={Eye} title={t("vision_title")} text={identity.vision} tone="bg-primary text-primary-foreground" iconClass="text-primary-foreground/70" />
      </div>
      <div className="md:col-span-3">
        <Card icon={Compass} title={t("mission_title")} text={identity.mission} tone="bg-card border border-border" iconClass="text-accent" />
      </div>
    </section>
  );
}