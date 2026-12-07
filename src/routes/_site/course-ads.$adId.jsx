import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, CalendarDays, Clock, Loader2, Mail, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { useAuth } from "@/lib/AuthContext";
import { requestEnrollment } from "@/lib/server-fns";
import { getPublicAd } from "@/lib/ads-fns";
import { AD_CATEGORY_LABEL } from "@/lib/adStatus";

export const Route = createFileRoute("/_site/course-ads/$adId")({
  loader: async ({ params }) => {
    const ad = await getPublicAd({ data: { id: params.adId } });
    if (!ad) throw notFound();
    return ad;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title || "إعلان دورة"} | المقارئ الإلكترونية بمعهد الإمام ابن الجزري` },
      { name: "description", content: loaderData?.description || "تفاصيل إعلان الدورة والتسجيل." },
    ],
  }),
  component: AdDetailPage,
});

const Row = ({ label, value }) =>
  value ? (
    <div className="rounded-xl bg-secondary/50 px-3 py-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm text-foreground">{value}</p>
    </div>
  ) : null;

function AdDetailPage() {
  const ad = Route.useLoaderData();
  const { user, navigateToLogin } = useAuth();
  const enroll = useServerFn(requestEnrollment);
  const [busy, setBusy] = useState(false);

  const register = async () => {
    if (!user) return navigateToLogin();
    if (!ad.course_id) {
      toast.error("التسجيل غير متاح حاليًا");
      return;
    }
    setBusy(true);
    try {
      await enroll({ data: { course_id: ad.course_id } });
      toast.success("تم إرسال طلب التسجيل، بانتظار اعتماد الإدارة");
    } catch (error) {
      toast.error(error?.message || "تعذّر إرسال طلب التسجيل");
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-5 sm:py-10">
      <Link to="/course-ads" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
        <ArrowRight className="h-4 w-4" />كل الإعلانات
      </Link>

      <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {ad.image_url ? (
          <Image src={ad.image_url} alt={ad.title} className="max-h-[420px] w-full object-cover" />
        ) : (
          <div className="flex h-48 items-center justify-center bg-secondary text-sm text-muted-foreground">إعلان دورة</div>
        )}

        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] text-primary">{AD_CATEGORY_LABEL[ad.category] || ""}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] ${ad.registration_closed ? "bg-secondary text-muted-foreground" : "bg-accent/15 text-accent"}`}>
              {ad.registration_closed ? "التسجيل مغلق" : "التسجيل مفتوح"}
            </span>
          </div>

          <h1 className="font-heading text-2xl font-bold text-primary sm:text-3xl">{ad.title}</h1>
          {ad.teacher_name && <p className="text-sm text-muted-foreground">المعلمة: {ad.teacher_name}</p>}
          {ad.description && <p className="whitespace-pre-line leading-relaxed text-foreground/85">{ad.description}</p>}
          {ad.objectives && (
            <div>
              <p className="font-heading text-sm font-bold text-foreground">أهداف الدورة</p>
              <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{ad.objectives}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
            {(ad.start_date || ad.end_date) && (
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {ad.start_date && `من ${ad.start_date}`}{ad.end_date && ` إلى ${ad.end_date}`}
              </span>
            )}
            {(ad.study_days || ad.time) && (
              <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{[ad.study_days, ad.time].filter(Boolean).join(" — ")}</span>
            )}
            {ad.show_seats && ad.seats_left !== null && (
              <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" />المقاعد المتبقية: {ad.seats_left}</span>
            )}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <Row label="القسم" value={ad.department} />
            <Row label="الفئة المستهدفة" value={ad.audience} />
            <Row label="المستوى" value={ad.level} />
            <Row label="فترة التسجيل" value={[ad.registration_start, ad.registration_end].filter(Boolean).join(" — ")} />
            <Row label="شروط الالتحاق" value={ad.requirements} />
            <Row label="معلومات إضافية" value={ad.extra_info} />
          </div>

          {ad.contact && (
            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Mail className="h-4 w-4" />{ad.contact}</p>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
            {ad.registration_closed ? (
              <span className="rounded-xl bg-secondary px-4 py-2 text-sm text-muted-foreground">التسجيل مغلق لهذه الدورة</span>
            ) : ad.registration_url ? (
              <Button asChild size="lg">
                <a href={ad.registration_url} target="_blank" rel="noreferrer">التسجيل</a>
              </Button>
            ) : (
              <Button size="lg" onClick={register} disabled={busy}>
                {busy && <Loader2 className="ml-1 h-4 w-4 animate-spin" />}التسجيل في الدورة
              </Button>
            )}
            {!user && !ad.registration_url && !ad.registration_closed && (
              <span className="text-xs text-muted-foreground">يتطلب التسجيل تسجيل الدخول بحساب العضوة.</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}