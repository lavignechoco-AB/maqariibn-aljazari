import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { BadgeCheck, Clock } from "lucide-react";
import { getMyMembership } from "@/lib/server-fns";
import { roleLabel } from "@/lib/roles";
import useIdentity from "@/hooks/useIdentity";
import { Image } from "@/components/ui/image";

export default function MembershipCard({ onAssigned }) {
  const fetchMine = useServerFn(getMyMembership);
  const { identity } = useIdentity();
  const [m, setM] = useState(null);
  const [loading, setLoading] = useState(true);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    fetchMine()
      .then((data) => {
        setM(data);
        if (data?.assigned) onAssigned?.();
      })
      .catch(() => setM(null))
      .finally(() => setLoading(false));
  }, [fetchMine, onAssigned]);

  if (loading) return <div className="h-44 animate-pulse rounded-2xl bg-secondary/60" />;
  if (!m) return null;

  const pending = m.status === "pending";

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-bl from-primary via-primary to-accent p-5 text-primary-foreground shadow-lg sm:p-6">
      <div className="pointer-events-none absolute inset-0 opacity-[0.15]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)", backgroundSize: "20px 20px" }} />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {identity?.logo_url && (
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white/90 p-1">
              <Image src={identity.logo_url} alt={identity.name || ""} className="h-full w-full" fittingType="fit" />
            </span>
          )}
          <div>
            <p className="text-xs text-primary-foreground/80">بطاقة عضوية رسمية</p>
            <p className="font-heading text-sm font-bold leading-tight">المقارئ الإلكترونية بمعهد الإمام ابن الجزري</p>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px]">
          {pending ? <Clock className="h-3 w-3" /> : <BadgeCheck className="h-3 w-3" />}
          {pending ? "قيد الاعتماد" : "سارية"}
        </span>
      </div>

      <p className="relative mt-5 font-heading text-xl font-bold">{m.full_name || "—"}</p>
      <p className="relative mt-1 text-sm text-primary-foreground/85">
        {pending ? `عضوية ${roleLabel(m.requested_role)} بانتظار اعتماد المديرة` : roleLabel(m.member_role)}
      </p>

      <div className="relative mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] text-primary-foreground/70">رقم العضوية</p>
          <p dir="ltr" className="font-mono text-base tracking-widest">{m.membership_no || "—"}</p>
        </div>
        <div>
          <p className="text-[11px] text-primary-foreground/70">تاريخ الإصدار</p>
          <p dir="ltr" className="text-sm">{m.membership_issued || "—"}</p>
        </div>
      </div>
    </div>
  );
}