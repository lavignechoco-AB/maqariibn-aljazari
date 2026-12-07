import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { HeartHandshake, ShieldAlert, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useLang } from "@/lib/i18n";
import { getMyVolunteerApplication, submitVolunteerApplication, updateVolunteerApplication } from "@/lib/server-fns";
import FileList from "@/components/volunteer/FileList";

export const Route = createFileRoute("/_site/volunteer")({
  head: () => ({
    meta: [
      { title: "طلبات التطوع | المقارئ الإلكترونية بمعهد الإمام ابن الجزري" },
      { name: "description", content: "التطوع في المقارئ الإلكترونية النسائية بمعهد الإمام ابن الجزري لخدمة كتاب الله تعالى." },
    ],
  }),
  component: VolunteerPage,
});

const AREAS = ["teaching", "admin", "media", "design", "tech", "other"];
const EMPTY = { full_name: "", email: "", phone: "", area: "", availability: "", experience: "" };

function VolunteerPage() {
  const { t } = useLang();
  const { user, isLoadingAuth, navigateToLogin } = useAuth();
  const fetchMine = useServerFn(getMyVolunteerApplication);
  const submitFn = useServerFn(submitVolunteerApplication);
  const updateFn = useServerFn(updateVolunteerApplication);
  const fileRef = useRef(null);

  const [mine, setMine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const load = useCallback(async () => {
    if (!user) return;
    const row = await fetchMine();
    setMine(row || null);
    if (row) {
      setForm({
        full_name: row.full_name || "",
        email: row.email || "",
        phone: row.phone || "",
        area: row.area || "",
        availability: row.availability || "",
        experience: row.experience || "",
      });
      setAttachments(row.attachments || []);
    } else {
      setForm({ ...EMPTY, full_name: user.full_name || "", email: user.email || "" });
    }
    setLoading(false);
  }, [user, fetchMine]);

  useEffect(() => {
    if (isLoadingAuth) return;
    if (!user) { setLoading(false); return; }
    load().catch(() => setLoading(false));
  }, [isLoadingAuth, user, load]);

  const pickFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    if (attachments.length + files.length > 8) return toast.error(t("vol_max"));
    setUploading(true);
    const added = [];
    for (const file of files) {
      const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
      if (!isPdf || file.size > 10 * 1024 * 1024) { toast.error(t("vol_invalid")); continue; }
      try {
        const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
        added.push({ name: file.name, file_uri });
      } catch {
        toast.error(t("vol_invalid"));
      }
    }
    setAttachments((prev) => [...prev, ...added]);
    setUploading(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.email.trim() || !form.area) return toast.error(t("vol_required"));
    setSaving(true);
    try {
      const row = await submitFn({ data: { ...form, attachments } });
      setMine(row);
      toast.success(t("vol_success"));
    } catch (err) {
      toast.error(err?.message || t("vol_error"));
    }
    setSaving(false);
  };

  const saveEdit = async () => {
    setSaving(true);
    try {
      const row = await updateFn({ data: { experience: form.experience, attachments } });
      setMine(row);
      toast.success(t("vol_saved"));
    } catch (err) {
      toast.error(err?.message || t("vol_error"));
    }
    setSaving(false);
  };

  const statusLabel = mine ? t(`vol_status_${mine.status}`) : "";
  const statusClass = mine?.status === "approved" ? "bg-accent/15 text-accent" : mine?.status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-chart-4/15 text-chart-4";

  const uploader = (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label>{t("vol_attachments")}</Label>
        <Button type="button" size="sm" variant="outline" className="border-primary/30 text-primary" disabled={uploading} onClick={() => fileRef.current?.click()}>
          <Upload className="ml-1 h-4 w-4" />{uploading ? t("vol_uploading") : t("vol_upload")}
        </Button>
      </div>
      <input ref={fileRef} type="file" accept="application/pdf,.pdf" multiple className="hidden" onChange={pickFiles} />
      <p className="text-xs text-muted-foreground">{t("vol_files_note")}</p>
      <FileList files={attachments} openLabel={t("vol_open")} removeLabel={t("vol_remove")} onRemove={(i) => setAttachments((prev) => prev.filter((_, idx) => idx !== i))} />
    </div>
  );

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-bl from-primary via-primary to-accent text-primary-foreground">
        <div className="pointer-events-none absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div className="relative mx-auto max-w-3xl px-4 py-12 text-center sm:px-5 sm:py-16">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><HeartHandshake className="h-7 w-7" /></span>
          <h1 className="mt-4 font-heading text-3xl font-bold sm:text-4xl">{t("vol_title")}</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-primary-foreground/85 sm:text-base">{t("vol_sub")}</p>
        </div>
      </section>

      <div className="mx-auto -mt-6 max-w-3xl px-4 pb-16 sm:px-5">
        <div className="flex items-start gap-3 rounded-2xl border border-chart-4/40 bg-chart-4/10 p-4 shadow-sm">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-chart-4" />
          <p className="text-sm font-medium leading-relaxed">{t("vol_notice")}</p>
        </div>

        {isLoadingAuth || loading ? (
          <div className="mt-5 rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">{t("vol_loading")}</div>
        ) : !user ? (
          <div className="mt-5 rounded-2xl border border-border bg-card p-8 text-center">
            <p className="font-heading text-lg font-bold text-primary">{t("vol_signin_title")}</p>
            <p className="mt-2 text-sm text-muted-foreground">{t("vol_signin_sub")}</p>
            <Button className="mt-5" onClick={() => navigateToLogin()}>{t("vol_signin_btn")}</Button>
          </div>
        ) : mine ? (
          <div className="mt-5 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-heading text-lg font-bold text-primary">{t("vol_edit_title")}</h2>
              <span className={`rounded-full px-3 py-1 text-xs ${statusClass}`}>{statusLabel}</span>
            </div>
            <p className="text-xs text-muted-foreground">{t("vol_edit_note")}</p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-secondary/40 px-3 py-2"><p className="text-xs text-muted-foreground">{t("vol_name")}</p><p className="mt-0.5 text-sm font-medium">{mine.full_name}</p></div>
              <div className="rounded-xl bg-secondary/40 px-3 py-2"><p className="text-xs text-muted-foreground">{t("vol_email")}</p><p className="mt-0.5 text-sm font-medium" dir="ltr">{mine.email}</p></div>
              <div className="rounded-xl bg-secondary/40 px-3 py-2"><p className="text-xs text-muted-foreground">{t("vol_area")}</p><p className="mt-0.5 text-sm font-medium">{t(`vol_area_${mine.area}`)}</p></div>
              <div className="rounded-xl bg-secondary/40 px-3 py-2"><p className="text-xs text-muted-foreground">{t("vol_availability")}</p><p className="mt-0.5 text-sm font-medium">{mine.availability || "—"}</p></div>
            </div>

            <div className="space-y-2"><Label>{t("vol_experience")}</Label><Textarea rows={4} value={form.experience} onChange={(e) => set("experience", e.target.value)} /></div>
            {uploader}
            <Button onClick={saveEdit} disabled={saving || uploading}>{saving ? t("vol_sending") : t("vol_save")}</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label>{t("vol_name")}</Label><Input value={form.full_name} onChange={(e) => set("full_name", e.target.value)} /></div>
              <div className="space-y-2"><Label>{t("vol_email")}</Label><Input type="email" dir="ltr" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
              <div className="space-y-2"><Label>{t("vol_phone")}</Label><Input dir="ltr" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="05xxxxxxxx" /></div>
              <div className="space-y-2">
                <Label>{t("vol_area")}</Label>
                <Select value={form.area} onValueChange={(v) => set("area", v)}>
                  <SelectTrigger><SelectValue placeholder={t("vol_area")} /></SelectTrigger>
                  <SelectContent>
                    {AREAS.map((a) => <SelectItem key={a} value={a}>{t(`vol_area_${a}`)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2"><Label>{t("vol_availability")}</Label><Input value={form.availability} onChange={(e) => set("availability", e.target.value)} /></div>
            <div className="space-y-2"><Label>{t("vol_experience")}</Label><Textarea rows={4} value={form.experience} onChange={(e) => set("experience", e.target.value)} /></div>
            {uploader}
            <Button type="submit" disabled={saving || uploading}>{saving ? t("vol_sending") : t("vol_submit")}</Button>
          </form>
        )}
      </div>
    </div>
  );
}