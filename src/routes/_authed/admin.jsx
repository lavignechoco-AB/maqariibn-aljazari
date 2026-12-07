import { useCallback, useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { base44 } from "@/api/base44Client";
import { listMembers } from "@/lib/server-fns";
import useIdentity from "@/hooks/useIdentity";
import AdminOverview from "@/components/admin/AdminOverview";
import RequestsPanel from "@/components/admin/RequestsPanel";
import MembersPanel from "@/components/admin/MembersPanel";
import IdentityEditor from "@/components/admin/IdentityEditor";
import ProgramsEditor from "@/components/admin/ProgramsEditor";
import CoursesPanel from "@/components/admin/CoursesPanel";
import AttendancePanel from "@/components/admin/AttendancePanel";
import CertificatesPanel from "@/components/admin/CertificatesPanel";
import AchievementsPanel from "@/components/admin/AchievementsPanel";
import ReportsPanel from "@/components/admin/ReportsPanel";
import VolunteerPanel from "@/components/admin/VolunteerPanel";
import AnnouncementsPanel from "@/components/admin/AnnouncementsPanel";
import VersionsPanel from "@/components/admin/VersionsPanel";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({ meta: [{ title: "لوحة تحكم المديرة" }] }),
  validateSearch: (s) => ({ tab: typeof s.tab === "string" ? s.tab : undefined }),
  component: Admin,
});

function Admin() {
  const { user } = Route.useRouteContext();
  const fetchMembers = useServerFn(listMembers);
  const { identity, programs, record, refresh } = useIdentity();
  const navigate = useNavigate();
  const tab = Route.useSearch().tab || "overview";
  const setTab = (t) => navigate({ to: "/admin", search: { tab: t } });
  const [members, setMembers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [tick, setTick] = useState(0);

  const loadPeople = useCallback(async () => {
    if (user?.role !== "admin") return;
    const [m, r] = await Promise.all([
      fetchMembers(),
      base44.entities.JoinRequest.list("-created_date", 100),
    ]);
    setMembers(m);
    setRequests(r.items || r);
  }, [fetchMembers, user?.role]);

  useEffect(() => { loadPeople(); }, [loadPeople]);

  const changed = async () => { await refresh(); setTick((t) => t + 1); };
  const peopleChanged = async () => { await loadPeople(); };

  if (user?.role !== "admin") {
    return <div className="p-10 text-center">هذه الصفحة مخصصة للمديرة فقط. <Link to="/" className="underline">العودة للرئيسية</Link></div>;
  }

  const pending = requests.filter((r) => r.status === "pending").length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-5 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h1 className="font-heading text-2xl font-bold text-primary sm:text-3xl">لوحة تحكم المديرة</h1>
        <Link to="/about" className="text-sm underline">معاينة الموقع</Link>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 text-xs sm:grid-cols-3 sm:text-sm">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="requests">الطلبات {pending ? `(${pending})` : ""}</TabsTrigger>
          <TabsTrigger value="members">الأعضاء</TabsTrigger>
          <TabsTrigger value="volunteers">التطوع</TabsTrigger>
          <TabsTrigger value="announcements">الإعلانات</TabsTrigger>
          <TabsTrigger value="courses">الدورات</TabsTrigger>
          <TabsTrigger value="attendance">الحضور</TabsTrigger>
          <TabsTrigger value="reports">التقارير</TabsTrigger>
          <TabsTrigger value="certificates">الشهادات</TabsTrigger>
          <TabsTrigger value="achievements">الإنجازات</TabsTrigger>
          <TabsTrigger value="identity">الهوية</TabsTrigger>
          <TabsTrigger value="programs">البرامج</TabsTrigger>
          <TabsTrigger value="versions">النسخ السابقة</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="pt-6">
          <AdminOverview members={members} pendingCount={pending} programsCount={programs.length} onTab={setTab} />
        </TabsContent>
        <TabsContent value="requests" className="pt-6"><RequestsPanel requests={requests} onChanged={peopleChanged} /></TabsContent>
        <TabsContent value="members" className="pt-6"><MembersPanel members={members} onChanged={peopleChanged} /></TabsContent>
        <TabsContent value="volunteers" className="pt-6"><VolunteerPanel /></TabsContent>
        <TabsContent value="announcements" className="pt-6"><AnnouncementsPanel /></TabsContent>
        <TabsContent value="courses" className="pt-6"><CoursesPanel members={members} programs={programs} /></TabsContent>
        <TabsContent value="attendance" className="pt-6"><AttendancePanel /></TabsContent>
        <TabsContent value="reports" className="pt-6"><ReportsPanel /></TabsContent>
        <TabsContent value="certificates" className="pt-6"><CertificatesPanel members={members} /></TabsContent>
        <TabsContent value="achievements" className="pt-6"><AchievementsPanel /></TabsContent>
        <TabsContent value="identity" className="pt-6"><IdentityEditor identity={identity} record={record} onSaved={changed} /></TabsContent>
        <TabsContent value="programs" className="pt-6"><ProgramsEditor programs={programs} saved={!!programs[0]?.id} onChanged={changed} /></TabsContent>
        <TabsContent value="versions" className="pt-6"><VersionsPanel onRestored={changed} refreshKey={tick} /></TabsContent>
      </Tabs>
    </div>
  );
}