import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Megaphone } from "lucide-react";
import { AD_CATEGORIES } from "@/lib/adStatus";
import { listPublicAds } from "@/lib/ads-fns";
import PublicAdCard from "@/components/ads/PublicAdCard";

export const Route = createFileRoute("/_site/course-ads/")({
  head: () => ({
    meta: [
      { title: "إعلانات الدورات والبرامج | المقارئ الإلكترونية بمعهد الإمام ابن الجزري" },
      {
        name: "description",
        content: "دورات الحفظ والتلاوة والمتون والقراءات والبرامج والفعاليات المعتمدة في المقارئ الإلكترونية بمعهد الإمام ابن الجزري.",
      },
    ],
  }),
  loader: () => listPublicAds(),
  component: CourseAdsPage,
});

function CourseAdsPage() {
  const ads = Route.useLoaderData();
  const [category, setCategory] = useState("all");
  const shown = category === "all" ? ads : ads.filter((a) => a.category === category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-5">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Megaphone className="h-3.5 w-3.5" />إعلانات معتمدة
        </span>
        <h1 className="mt-3 font-heading text-3xl font-bold text-primary sm:text-4xl">إعلانات الدورات والبرامج</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
          الدورات والبرامج المعتمدة والمنشورة، مع إمكانية الاطلاع على التفاصيل والتسجيل.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {[{ value: "all", label: "الكل" }, ...AD_CATEGORIES].map((c) => (
          <button
            key={c.value}
            onClick={() => setCategory(c.value)}
            className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
              category === c.value ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-12 text-center text-sm text-muted-foreground">لا توجد إعلانات منشورة في هذا التصنيف حاليًا.</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((ad) => <PublicAdCard key={ad.id} ad={ad} />)}
        </div>
      )}
    </div>
  );
}