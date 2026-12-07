import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { BadgeCheck, Search, ShieldCheck, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { verifyCertificate } from "@/lib/server-fns";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/_site/verify")({
  validateSearch: (s) => ({ serial: typeof s.serial === "string" ? s.serial : undefined }),
  head: () => ({
    meta: [
      { title: "التحقق من الشهادات | المقارئ الإلكترونية بمعهد الإمام ابن الجزري" },
      { name: "description", content: "تحقّقي من صحة شهادة أو إجازة صادرة من المقارئ الإلكترونية بمعهد الإمام ابن الجزري بإدخال رقمها التسلسلي." },
    ],
  }),
  component: VerifyPage,
});

function VerifyPage() {
  const { serial } = Route.useSearch();
  const navigate = useNavigate();
  const verify = useServerFn(verifyCertificate);
  const { t } = useLang();
  const [value, setValue] = useState(serial || "");
  const [result, setResult] = useState(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!serial) return;
    setLoading(true);
    verify({ data: { serial } })
      .then((r) => setResult(r ?? null))
      .catch(() => setResult(null))
      .finally(() => setLoading(false));
  }, [serial, verify]);

  const submit = (e) => {
    e.preventDefault();
    if (!value.trim()) return;
    navigate({ to: "/verify", search: { serial: value.trim() } });
  };

  const KIND_KEYS = { ijazah: "verify_ijazah", attendance: "verify_attendance", passing: "verify_passing", appreciation: "verify_appreciation", certificate: "verify_certificate" };

  const fields = result
    ? [
        [t("verify_student"), result.student_name],
        [t("verify_kind"), t(KIND_KEYS[result.kind] || "verify_certificate")],
        [t("verify_doc_title"), result.title],
        [t("verify_period"), result.period],
        [t("verify_grade"), result.grade],
        [t("verify_issuer"), result.issued_by],
        [t("verify_date"), result.issued_date],
        [t("verify_serial"), result.serial],
      ].filter(([, v]) => v)
    : [];

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-bl from-primary via-primary to-accent text-primary-foreground">
        <div className="pointer-events-none absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div className="relative mx-auto max-w-3xl px-4 py-12 text-center sm:px-5 sm:py-16">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><ShieldCheck className="h-7 w-7" /></span>
          <h1 className="mt-4 font-heading text-3xl font-bold sm:text-4xl">{t("verify_title")}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/85 sm:text-base">{t("verify_subtitle")}</p>
        </div>
      </section>

      <div className="mx-auto -mt-6 max-w-3xl px-4 pb-16 sm:px-5">
        <form onSubmit={submit} className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-md sm:flex-row">
          <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder={t("verify_placeholder")} className="text-center font-mono sm:text-right" dir="ltr" />
          <Button type="submit" disabled={loading} className="shrink-0">
            <Search className="ml-1 h-4 w-4" />{loading ? t("verify_checking") : t("verify_btn")}
          </Button>
        </form>

        {result === null && (
          <div className="mt-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
            <XCircle className="mx-auto h-8 w-8 text-destructive" />
            <p className="mt-2 font-heading font-bold text-destructive">{t("verify_notfound")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("verify_notfound_hint")}</p>
          </div>
        )}

        {result && (
          <div className="mt-5 overflow-hidden rounded-2xl border border-accent/40 bg-card shadow-sm">
            <div className="flex items-center gap-3 bg-accent/10 px-5 py-4">
              <BadgeCheck className="h-7 w-7 text-accent" />
              <div>
                <p className="font-heading text-base font-bold text-accent">{t("verify_ok")}</p>
                <p className="text-xs text-muted-foreground">{t("verify_ok_sub")}</p>
              </div>
            </div>
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              {fields.map(([label, v]) => (
                <div key={label} className="rounded-xl bg-secondary/40 px-3 py-2">
                  <p className="text-xs text-muted-foreground">{label}</p>
                  <p className={`mt-0.5 font-medium ${label === t("verify_serial") ? "font-mono" : ""}`} dir={label === t("verify_serial") ? "ltr" : undefined}>{v}</p>
                </div>
              ))}
            </div>
            {result.sanad && (
              <div className="border-t border-border px-5 py-4">
                <p className="text-xs font-bold text-muted-foreground">{t("verify_sanad")}</p>
                <p className="mt-1 text-sm leading-loose">{result.sanad}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}