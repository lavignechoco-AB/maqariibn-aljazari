import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

async function assertSupervisor(context) {
  const users = await context.getBase44().asServiceRole.entities.User.list();
  const me = users.find((u) => u.id === context.user.id);
  const allowed = context.user.role === "admin" || ["supervisor", "director"].includes(me?.member_role);
  if (!allowed) throw Object.assign(new Error("Forbidden"), { status: 403 });
}

// Overview for supervisors (and the director): read-only monitoring of courses,
// enrollments and attendance. Members without that role are refused.
export const getSupervisorOverview = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    await assertSupervisor(context);
    const sr = context.getBase44().asServiceRole;
    const users = await sr.entities.User.list();
    const me = users.find((u) => u.id === context.user.id);

    const [courses, enrollments, attendanceRows] = await Promise.all([
      sr.entities.Course.list("-created_date", 200),
      sr.entities.Enrollment.list("-created_date", 500),
      sr.entities.Attendance.aggregate({ groupBy: "status" }),
    ]);

    const approved = enrollments.filter((e) => e.status === "approved");
    const pending = enrollments.filter((e) => e.status === "pending");
    const att = {};
    for (const row of attendanceRows?.rows || []) att[row.status] = row.count || 0;

    return {
      me: { full_name: me?.full_name || "", member_role: me?.member_role || null },
      totals: {
        courses: courses.length,
        open_courses: courses.filter((c) => c.status === "open").length,
        students: users.filter((u) => u.member_role === "student").length,
        approved: approved.length,
        pending: pending.length,
      },
      attendance: {
        present: att.present || 0,
        absent: att.absent || 0,
        late: att.late || 0,
        excused: att.excused || 0,
      },
      courses: courses.map((c) => ({
        id: c.id,
        title: c.title,
        teacher_name: c.teacher_name || "",
        schedule: c.schedule || "",
        status: c.status,
        capacity: c.capacity || 0,
        approved: approved.filter((e) => e.course_id === c.id).length,
        pending: pending.filter((e) => e.course_id === c.id).length,
      })),
    };
  });

// Read-only attendance of one course, for the supervisor's follow-up.
export const getSupervisorCourseAttendance = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ course_id: z.string() }))
  .handler(async ({ data, context }) => {
    await assertSupervisor(context);
    const sr = context.getBase44().asServiceRole;
    const course = await sr.entities.Course.get(data.course_id).catch(() => null);
    if (!course) throw Object.assign(new Error("الدورة غير موجودة"), { status: 404 });

    const [records, enrollments] = await Promise.all([
      sr.entities.Attendance.filter({ course_id: course.id }),
      sr.entities.Enrollment.filter({ course_id: course.id, status: "approved" }),
    ]);

    return {
      course: { id: course.id, title: course.title, teacher_name: course.teacher_name || "" },
      students: enrollments.map((e) => ({
        student_id: e.student_id,
        student_name: e.student_name || e.student_email || "",
      })),
      records,
    };
  });