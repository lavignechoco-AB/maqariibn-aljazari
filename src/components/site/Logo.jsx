import { Image } from "@/components/ui/image";

export default function Logo({ identity, className = "h-14" }) {
  if (identity.logo_url) {
    return <Image src={identity.logo_url} alt={identity.name} fittingType="fit" className={`${className} w-auto`} />;
  }
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-xl font-bold text-accent-foreground">ج</div>
      <span className="font-heading text-base font-bold leading-tight text-primary sm:text-lg">{identity.name}</span>
    </div>
  );
}