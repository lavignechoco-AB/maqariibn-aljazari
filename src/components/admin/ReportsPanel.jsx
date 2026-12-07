import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listReports } from "@/lib/server-fns";
import ReportStats from "@/components/admin/reports/ReportStats";
import AttendanceOverview from "@/components/admin/reports/AttendanceOverview";
import CourseAttendanceTable from "@/components/admin/reports/CourseAttendanceTable";

export default function ReportsPanel() {
  const fetchReports = useServerFn(listReports);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchReports().then(setData).catch(() => setData(null));
  }, [fetchReports]);

  if (!data) {
    return <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">جارٍ تحميل التقارير...</div>;
  }

  return (
    <div className="space-y-5">
      <ReportStats totals={data.totals} certificates={data.certificates} />
      <AttendanceOverview attendance={data.attendance} enrollments={data.enrollments} />
      <CourseAttendanceTable courses={data.courses} />
    </div>
  );
}