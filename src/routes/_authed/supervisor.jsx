import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LayoutDashboard, ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { roleLabel, ROLE_BADGE } from "@/lib/roles";
import { getSupervisorOverview } from "@/lib/supervisor-fns";
import MembershipCard from "@/components/member/MembershipCard";
import OverviewStats from "@/components/supervisor/OverviewStats";
import AttendanceSummary from "@/components/supervisor/AttendanceSummary";
import CoursesMonitor from "@/components/supervisor/CoursesMonitor";
import CourseAttendanceDialog from "@/components/supervisor/CourseAttendanceDialog";

export const Route = createFileRoute("/_authed/supervisor")({
  head: () => ({ meta: [{ title: "لوحة المشرفة" }] }),
  component: SupervisorPage,
});

function SupervisorPage() {
  const { user } = Route.useRouteContext();
  const { refresh } = useAuth();
  const fetchOverview = useServerFn(getSupervisorOverview);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [activeCourse, setActiveCourse] = useState(null);

  useEffect(() => {
    fetchOverview()
      .then(setData)
      .catch((error) => {
        if (error?.status === 403) setDenied(true);
      })
      .finally(() => setLoading(false));
  }, [fetchOverview]);

  if (loading) {
    return <p className="mx-auto max-w-4xl px-4 py-10 text-sm text-muted-foreground">جارٍ التحميل...</p>;
  }

  if (denied) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-muted-foreground" />
        <h1 className="mt-4 font-heading text-xl font-bold text-primary">هذه الصفحة مخصّصة للمشرفة</h1>
        <p className="mt-2 text-sm text-muted-foreground">يمكنك متابعة دوراتك وحضورك من لوحتك الشخصية.</p>
        <Link
          to="/dashboard"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          <LayoutDashboard className="h-4 w-4" />لوحتي
        </Link>
      </div>
    );
  }

  if (!data) {
    return <p className="mx-auto max-w-4xl px-4 py-10 text-sm text-muted-foreground">تعذّر تحميل البيانات، حاولي تحديث الصفحة.</p>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-5 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary sm:text-3xl">لوحة المشرفة</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            أهلًا {data?.me?.full_name || user?.full_name || user?.email}
            <span className={`rounded-full px-3 py-1 text-xs ${ROLE_BADGE[data?.me?.member_role] || "bg-secondary text-secondary-foreground"}`}>
              {roleLabel(data?.me?.member_role)}
            </span>
          </p>
        </div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-primary/30 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/10"
        >
          <LayoutDashboard className="h-4 w-4" />لوحتي
        </Link>
      </div>

      <p className="mt-3 rounded-xl bg-secondary/60 px-4 py-2 text-xs text-muted-foreground">
        متابعة الدورات والتسجيلات والحضور — للاطلاع فقط.
      </p>

      <div className="mt-5 space-y-4">
        <MembershipCard onAssigned={refresh} />
        <OverviewStats totals={data.totals} />
        <AttendanceSummary attendance={data.attendance} />
        <CoursesMonitor courses={data.courses} onOpenAttendance={setActiveCourse} />
      </div>

      <CourseAttendanceDialog
        course={activeCourse}
        open={!!activeCourse}
        onOpenChange={(v) => !v && setActiveCourse(null)}
      />
    </div>
  );
}