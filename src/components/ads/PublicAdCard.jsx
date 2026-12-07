import { Link } from "@tanstack/react-router";
import { CalendarDays, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { AD_CATEGORY_LABEL } from "@/lib/adStatus";

export default function PublicAdCard({ ad }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      {ad.image_url ? (
        <Image src={ad.image_url} alt={ad.title} className="h-44 w-full object-cover" />
      ) : (
        <div className="flex h-44 items-center justify-center bg-secondary text-sm text-muted-foreground">إعلان دورة</div>
      )}
      <div className="flex flex-1 flex-col p-4">
        <span className="w-fit rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] text-primary">
          {AD_CATEGORY_LABEL[ad.category] || ""}
        </span>
        <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-foreground">{ad.title}</h3>
        {ad.teacher_name && <p className="mt-0.5 text-xs text-muted-foreground">المعلمة: {ad.teacher_name}</p>}
        {ad.description && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{ad.description}</p>}

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {ad.start_date && (
            <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{ad.start_date}</span>
          )}
          {ad.show_seats && ad.seats_left !== null && (
            <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />المتبقي {ad.seats_left}</span>
          )}
        </div>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <Button asChild size="sm" variant="outline" className="flex-1">
            <Link to="/course-ads/$adId" params={{ adId: ad.id }}>التفاصيل</Link>
          </Button>
          {ad.registration_closed ? (
            <span className="flex-1 rounded-md bg-secondary px-3 py-2 text-center text-xs text-muted-foreground">التسجيل مغلق</span>
          ) : (
            <Button asChild size="sm" className="flex-1">
              <Link to="/course-ads/$adId" params={{ adId: ad.id }}>التسجيل</Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}