import { Users, GraduationCap, ClipboardList, BookOpen } from "lucide-react";
import { MEMBER_ROLES } from "@/lib/roles";

function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className={`rounded-2xl border border-border bg-card p-4 ${tone || ""}`}>
      <Icon className="h-5 w-5 text-accent" />
      <p className="mt-3 font-heading text-2xl font-bold text-primary">{value}</p>
      <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
    </div>
  );
}

export default function AdminOverview({ members, pendingCount, programsCount, onTab }) {
  const count = (r) => members.filter((m) => m.member_role === r).length;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <Stat icon={Users} label="إجمالي الأعضاء" value={members.length} />
        <Stat icon={GraduationCap} label="طالبات" value={count("student")} />
        <Stat icon={Users} label="معلمات ومشرفات" value={count("teacher") + count("supervisor")} />
        <Stat icon={ClipboardList} label="طلبات قيد المراجعة" value={pendingCount} />
      </div>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => onTab("requests")} className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">مراجعة الطلبات ({pendingCount})</button>
        <button onClick={() => onTab("members")} className="rounded-xl border border-primary/30 bg-card px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10">إدارة الأعضاء</button>
        <button onClick={() => onTab("identity")} className="rounded-xl border border-primary/30 bg-card px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10"><BookOpen className="ml-1 inline h-4 w-4" />تعديل محتوى الموقع</button>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4">
        <p className="text-sm font-medium">توزيع الأعضاء</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {MEMBER_ROLES.map((r) => (
            <span key={r.value} className="rounded-full bg-secondary px-3 py-1 text-xs">{r.label}: {count(r.value)}</span>
          ))}
          <span className="rounded-full bg-secondary px-3 py-1 text-xs">بدون عضوية: {members.filter((m) => !m.member_role).length}</span>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">عدد البرامج المنشورة: {programsCount}</p>
    </div>
  );
}