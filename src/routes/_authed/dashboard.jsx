import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ClipboardCheck, LayoutDashboard } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { roleLabel, ROLE_BADGE } from "@/lib/roles";
import { listCourses, listMyEnrollments, listTeacherCourses } from "@/lib/server-fns";
import useIdentity from "@/hooks/useIdentity";
import ProfileCard from "@/components/member/ProfileCard";
import MembershipCard from "@/components/member/MembershipCard";
import RequestStatus from "@/components/member/RequestStatus";
import ProgramsCard from "@/components/member/ProgramsCard";
import AvailableCourses from "@/components/member/AvailableCourses";
import MyEnrollments from "@/components/member/MyEnrollments";
import TeacherCourses from "@/components/member/TeacherCourses";
import TeacherAttendance from "@/components/member/TeacherAttendance";
import MyAttendance from "@/components/member/MyAttendance";
import MyCertificates from "@/components/member/MyCertificates";

export const Route = createFileRoute("/_authed/dashboard")({
  head: () => ({ meta: [{ title: "لوحتي" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = Route.useRouteContext();
  const { refresh } = useAuth();
  const { programs } = useIdentity();
  const fetchCourses = useServerFn(listCourses);
  const fetchMine = useServerFn(listMyEnrollments);
  const fetchTeacher = useServerFn(listTeacherCourses);
  const [requests, setRequests] = useState([]);
  const [courses, setCourses] = useState([]);
  const [mine, setMine] = useState([]);
  const [teacherCourses, setTeacherCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const [r, c, m] = await Promise.all([
      base44.entities.JoinRequest.list("-created_date", 20),
      fetchCourses(),
      fetchMine(),
    ]);
    setRequests((r.items || r).filter((x) => x.created_by_id === user?.id));
    setCourses(c);
    setMine(m);
    if (user?.member_role === "teacher") setTeacherCourses(await fetchTeacher());
    setLoading(false);
  }, [user?.id, user?.member_role, fetchCourses, fetchMine, fetchTeacher]);

  useEffect(() => { load(); }, [load]);

  const latest = requests[0];
  const role = user?.member_role;
  const isTeacher = role === "teacher";
  const hasActive = mine.some((e) => e.status === "pending" || e.status === "approved");
  const title = isTeacher ? "لوحة المعلمة" : role === "supervisor" ? "لوحة المشرفة" : role === "director" || user?.role === "admin" ? "لوحة المديرة" : "لوحة الطالبة";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-5 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary sm:text-3xl">{title}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            أهلًا {user?.full_name || user?.email}
            <span className={`rounded-full px-3 py-1 text-xs ${ROLE_BADGE[role] || "bg-secondary text-secondary-foreground"}`}>{roleLabel(role)}</span>
          </p>
        </div>
        {user?.role === "admin" && (
          <Link to="/admin" className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
            <LayoutDashboard className="h-4 w-4" />لوحة تحكم المديرة
          </Link>
        )}
        {user?.member_role === "supervisor" && (
          <Link to="/supervisor" className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-foreground">
            <ClipboardCheck className="h-4 w-4" />لوحة المشرفة
          </Link>
        )}
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">جارٍ التحميل...</p>
      ) : (
        <div className="mt-6 space-y-4">
          <MembershipCard onAssigned={refresh} />
          <ProfileCard user={user} onSaved={refresh} />
          <RequestStatus request={latest} />
          {isTeacher ? (
            <>
              <TeacherCourses courses={teacherCourses} />
              <TeacherAttendance courses={teacherCourses} />
            </>
          ) : (
            <>
              <MyEnrollments enrollments={mine} />
              <MyAttendance />
              <MyCertificates />
              <AvailableCourses courses={courses} hasActive={hasActive} onRequested={load} />
            </>
          )}
          <ProgramsCard programs={programs} current={latest?.status === "approved" ? latest.program : null} />
        </div>
      )}
    </div>
  );
}