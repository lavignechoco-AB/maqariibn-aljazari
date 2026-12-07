import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const Rate = z.number().min(1).max(5);

function assertAdmin(context) {
  if (context.user?.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
}

async function approvedEnrollment(sr, course_id, user_id) {
  const rows = await sr.entities.Enrollment.filter({ course_id, student_id: user_id, status: "approved" });
  return rows[0] || null;
}

// بيانات نموذج التقييم: الدورة، وهل سبق الإرسال، وهل التسجيل مقبول.
export const getCourseEvaluation = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ course_id: z.string() }))
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const course = await sr.entities.Course.get(data.course_id).catch(() => null);
    if (!course) throw Object.assign(new Error("الدورة غير موجودة"), { status: 404 });
    const [enrollment, existing] = await Promise.all([
      approvedEnrollment(sr, course.id, context.user.id),
      sr.entities.CourseEvaluation.filter({ course_id: course.id, student_id: context.user.id }),
    ]);
    return {
      course: { id: course.id, title: course.title, teacher_name: course.teacher_name || "" },
      student_name: context.user.full_name || enrollment?.student_name || "",
      enrolled: Boolean(enrollment) || context.user.role === "admin",
      evaluation: existing[0] || null,
    };
  });

export const submitCourseEvaluation = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      course_id: z.string(),
      content_rate: Rate,
      teacher_rate: Rate,
      organization_rate: Rate,
      benefit_rate: Rate,
      notes: z.string().max(2000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const course = await sr.entities.Course.get(data.course_id).catch(() => null);
    if (!course) throw Object.assign(new Error("الدورة غير موجودة"), { status: 404 });

    const enrollment = await approvedEnrollment(sr, course.id, context.user.id);
    if (!enrollment) {
      throw Object.assign(new Error("التقييم متاح للمسجّلات المقبولات في الدورة فقط"), { status: 403 });
    }

    const existing = await sr.entities.CourseEvaluation.filter({ course_id: course.id, student_id: context.user.id });
    if (existing.length) throw Object.assign(new Error("سبق إرسال تقييمك لهذه الدورة"), { status: 409 });

    // الإنشاء بحساب الطالبة حتى يُربط التقييم بها.
    return context.getBase44().entities.CourseEvaluation.create({
      course_id: course.id,
      course_title: course.title,
      teacher_name: course.teacher_name || "",
      student_id: context.user.id,
      student_name: context.user.full_name || enrollment.student_name || "",
      content_rate: data.content_rate,
      teacher_rate: data.teacher_rate,
      organization_rate: data.organization_rate,
      benefit_rate: data.benefit_rate,
      notes: data.notes || "",
      submitted_date: new Date().toISOString().slice(0, 10),
    });
  });

export const listAllEvaluations = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context);
    return context.getBase44().asServiceRole.entities.CourseEvaluation.list("-created_date", 500);
  });

// الدورات المقبولة لطالبة معيّنة مع بيان وصول تقييمها (لإصدار الشهادة).
export const listStudentCourses = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ student_id: z.string() }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const sr = context.getBase44().asServiceRole;
    const [enrollments, evaluations] = await Promise.all([
      sr.entities.Enrollment.filter({ student_id: data.student_id, status: "approved" }),
      sr.entities.CourseEvaluation.filter({ student_id: data.student_id }),
    ]);
    return enrollments.map((e) => ({
      course_id: e.course_id,
      course_title: e.course_title || "",
      evaluated: evaluations.some((x) => x.course_id === e.course_id),
    }));
  });