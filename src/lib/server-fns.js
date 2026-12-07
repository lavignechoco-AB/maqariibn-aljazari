import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { certKindLabel } from "@/lib/certificateTemplates";

const MemberRole = z.enum(["student", "teacher", "supervisor", "director"]);

function assertAdmin(context) {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
}

function membershipYear() {
  try {
    const label = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { year: "numeric" }).format(new Date());
    const match = label.match(/\d{3,4}/);
    if (match) return match[0];
  } catch {
    /* fall back to the Gregorian year */
  }
  return String(new Date().getFullYear());
}

function nextMembershipNo(users) {
  const year = membershipYear();
  const taken = new Set(users.map((u) => u.membership_no).filter(Boolean));
  let seq = users.filter((u) => u.membership_no).length + 1;
  let no = `IJZ-${year}-${String(seq).padStart(4, "0")}`;
  while (taken.has(no)) {
    seq += 1;
    no = `IJZ-${year}-${String(seq).padStart(4, "0")}`;
  }
  return no;
}

function membershipPatch(users, role) {
  return {
    member_role: role,
    membership_no: nextMembershipNo(users),
    membership_issued: new Date().toISOString().slice(0, 10),
  };
}

const APP_URL = "https://maqariibn-aljazari.base44.app";

const VOLUNTEER_AREAS = {
  teaching: "تعليم القرآن",
  admin: "إدارة وتنظيم",
  media: "إعلام وتواصل",
  design: "تصميم",
  tech: "تقنية",
  other: "أخرى",
};

async function sendTemplate(sr, to, template_name, variables) {
  if (!to) return;
  try {
    await sr.integrations.Core.SendEmail({ to, template_name, category: "transactional", variables });
  } catch {
    /* إشعار البريد لا يوقف العملية */
  }
}

export const listMembers = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context);
    const users = await context.getBase44().asServiceRole.entities.User.list();
    return users.map((u) => ({
      id: u.id,
      full_name: u.full_name || "",
      email: u.email,
      role: u.role,
      member_role: u.member_role || null,
      phone: u.phone || "",
      created_date: u.created_date,
    }));
  });

export const setMemberRole = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ user_id: z.string(), member_role: MemberRole }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const sr = context.getBase44().asServiceRole;
    const users = await sr.entities.User.list();
    const target = users.find((u) => u.id === data.user_id);
    const patch = target?.membership_no
      ? { member_role: data.member_role }
      : membershipPatch(users, data.member_role);
    await sr.entities.User.update(data.user_id, patch);
    return { ok: true };
  });

// Ensures every member has an official membership number and, for students,
// an automatic "student" membership. Teachers/supervisors stay unassigned
// while their request is still awaiting the director's approval.
export const getMyMembership = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const sr = context.getBase44().asServiceRole;
    const allUsers = await sr.entities.User.list();
    let me = allUsers.find((u) => u.id === context.user.id);
    if (!me) throw Object.assign(new Error("Not found"), { status: 404 });

    if (!me.member_role) {
      const pending = await sr.entities.JoinRequest.filter({ created_by_id: me.id, status: "pending" });
      const awaiting = pending.find((r) => ["teacher", "supervisor", "director"].includes(r.requested_role));
      if (awaiting) {
        return {
          full_name: me.full_name || "",
          email: me.email,
          member_role: null,
          membership_no: null,
          membership_issued: null,
          status: "pending",
          requested_role: awaiting.requested_role,
        };
      }
    }

    if (!me.member_role || !me.membership_no) {
      const users = allUsers;
      const patch = me.membership_no
        ? { member_role: me.member_role || (me.role === "admin" ? "director" : "student") }
        : membershipPatch(users, me.member_role || (me.role === "admin" ? "director" : "student"));
      me = await sr.entities.User.update(me.id, patch);
      return {
        full_name: me.full_name || "",
        email: me.email,
        member_role: me.member_role,
        membership_no: me.membership_no,
        membership_issued: me.membership_issued,
        status: "active",
        requested_role: null,
        assigned: true,
      };
    }

    return {
      full_name: me.full_name || "",
      email: me.email,
      member_role: me.member_role,
      membership_no: me.membership_no,
      membership_issued: me.membership_issued,
      status: "active",
      requested_role: null,
    };
  });

export const reviewJoinRequest = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string(),
      action: z.enum(["approve", "reject"]),
      member_role: MemberRole.optional(),
      review_notes: z.string().max(1000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const sr = context.getBase44().asServiceRole;
    const request = await sr.entities.JoinRequest.get(data.id);
    if (!request) throw Object.assign(new Error("Not found"), { status: 404 });

    const patch = {
      status: data.action === "approve" ? "approved" : "rejected",
      review_notes: data.review_notes || "",
      reviewed_date: new Date().toISOString(),
    };

    if (data.action === "approve") {
      const users = await sr.entities.User.list();
      const match = users.find((u) => (u.email || "").toLowerCase() === (request.email || "").toLowerCase());
      if (!match) throw Object.assign(new Error("لا يوجد حساب مسجّل بهذا البريد"), { status: 404 });
      const role = data.member_role || request.requested_role;
      await sr.entities.User.update(
        match.id,
        match.membership_no ? { member_role: role } : membershipPatch(users, role),
      );
    }

    await sr.entities.JoinRequest.update(request.id, patch);
    return { ok: true };
  });

const CourseInput = z.object({
  title: z.string().min(1).max(200),
  program: z.string().max(200).optional(),
  description: z.string().max(3000).optional(),
  teacher_id: z.string().max(100).optional(),
  teacher_name: z.string().max(200).optional(),
  schedule: z.string().max(300).optional(),
  start_date: z.string().max(40).optional(),
  capacity: z.number().min(1).max(300).optional(),
  zoom_link: z.string().max(500).optional(),
  status: z.enum(["open", "closed"]).optional(),
});

// Public (signed-in) catalogue: never exposes the room link.
export const listCourses = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const sr = context.getBase44().asServiceRole;
    const [courses, enrollments] = await Promise.all([
      sr.entities.Course.list("-created_date", 100),
      sr.entities.Enrollment.list("-created_date", 500),
    ]);
    const approved = enrollments.filter((e) => e.status === "approved");
    return courses.map(({ zoom_link, ...c }) => ({
      ...c,
      enrolled: approved.filter((e) => e.course_id === c.id).length,
    }));
  });

export const listAdminCourses = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context);
    return context.getBase44().asServiceRole.entities.Course.list("-created_date", 200);
  });

export const saveCourse = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(CourseInput.extend({ id: z.string().optional() }))
  .handler(async ({ data: { id, ...patch }, context }) => {
    assertAdmin(context);
    const courses = context.getBase44().asServiceRole.entities.Course;
    if (id) return courses.update(id, patch);
    return courses.create({ status: "open", ...patch });
  });

export const deleteCourse = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const sr = context.getBase44().asServiceRole;
    await sr.entities.Enrollment.deleteMany({ course_id: data.id });
    await sr.entities.Course.delete(data.id);
    return { ok: true };
  });

export const requestEnrollment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ course_id: z.string() }))
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const user = context.user;
    const course = await sr.entities.Course.get(data.course_id);
    if (!course || course.status !== "open") {
      throw Object.assign(new Error("التسجيل في هذه الدورة غير متاح"), { status: 400 });
    }
    const mine = await sr.entities.Enrollment.filter({ student_id: user.id });
    if (mine.some((e) => e.status === "pending" || e.status === "approved")) {
      throw Object.assign(new Error("لديك تسجيل نشط بالفعل، لا يمكن التسجيل في أكثر من دورة في وقت واحد"), { status: 409 });
    }
    if (course.capacity) {
      const approved = await sr.entities.Enrollment.count({ course_id: course.id, status: "approved" });
      if (approved >= course.capacity) throw Object.assign(new Error("اكتمل العدد في هذه الدورة"), { status: 409 });
    }
    await sr.entities.Enrollment.create({
      course_id: course.id,
      course_title: course.title,
      student_id: user.id,
      student_name: user.full_name || "",
      student_email: user.email,
      status: "pending",
    });
    return { ok: true };
  });

export const listMyEnrollments = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const sr = context.getBase44().asServiceRole;
    const [enrollments, courses, evaluations] = await Promise.all([
      sr.entities.Enrollment.filter({ student_id: context.user.id }),
      sr.entities.Course.list("-created_date", 100),
      sr.entities.CourseEvaluation.filter({ student_id: context.user.id }),
    ]);
    return enrollments.map((e) => {
      const c = courses.find((x) => x.id === e.course_id);
      return {
        ...e,
        schedule: c?.schedule || "",
        teacher_name: c?.teacher_name || "",
        zoom_link: e.status === "approved" ? c?.zoom_link || "" : "",
        evaluated: evaluations.some((x) => x.course_id === e.course_id),
      };
    });
  });

export const listAdminEnrollments = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context);
    return context.getBase44().asServiceRole.entities.Enrollment.list("-created_date", 300);
  });

export const reviewEnrollment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), action: z.enum(["approve", "reject"]) }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const sr = context.getBase44().asServiceRole;
    const enrollment = await sr.entities.Enrollment.update(data.id, {
      status: data.action === "approve" ? "approved" : "rejected",
    });
    if (data.action === "approve" && enrollment?.student_email) {
      const course = await sr.entities.Course.get(enrollment.course_id).catch(() => null);
      await sendTemplate(sr, enrollment.student_email, "EnrollmentApproved", {
        first_name: (enrollment.student_name || "").split(" ")[0] || "الطالبة",
        course_title: enrollment.course_title || course?.title || "",
        schedule: course?.schedule || "يُحدَّد لاحقًا",
        dashboard_url: `${APP_URL}/dashboard`,
      });
    }
    return { ok: true };
  });

export const listTeacherCourses = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const sr = context.getBase44().asServiceRole;
    const [courses, enrollments] = await Promise.all([
      sr.entities.Course.filter({ teacher_id: context.user.id }),
      sr.entities.Enrollment.list("-created_date", 500),
    ]);
    return courses.map((c) => ({
      ...c,
      students: enrollments.filter((e) => e.course_id === c.id && e.status !== "rejected"),
    }));
  });

const AttendanceStatus = z.enum(["present", "absent", "late", "excused"]);

// The course must belong to the caller's teaching load, unless the caller is the director.
async function ownedCourse(context, course_id) {
  const sr = context.getBase44().asServiceRole;
  const course = await sr.entities.Course.get(course_id).catch(() => null);
  if (!course) throw Object.assign(new Error("الدورة غير موجودة"), { status: 404 });
  if (context.user.role !== "admin" && course.teacher_id !== context.user.id) {
    throw Object.assign(new Error("Forbidden"), { status: 403 });
  }
  return course;
}

export const listCourseAttendance = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ course_id: z.string() }))
  .handler(async ({ data, context }) => {
    const course = await ownedCourse(context, data.course_id);
    const sr = context.getBase44().asServiceRole;
    const [records, enrollments] = await Promise.all([
      sr.entities.Attendance.filter({ course_id: course.id }),
      sr.entities.Enrollment.filter({ course_id: course.id, status: "approved" }),
    ]);
    return {
      course: { id: course.id, title: course.title },
      students: enrollments.map((e) => ({ student_id: e.student_id, student_name: e.student_name || e.student_email })),
      records,
    };
  });

export const saveAttendance = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      course_id: z.string(),
      date: z.string().min(4).max(40),
      entries: z
        .array(
          z.object({
            student_id: z.string(),
            student_name: z.string().max(200).optional(),
            status: AttendanceStatus,
            notes: z.string().max(500).optional(),
          }),
        )
        .min(1)
        .max(300),
    }),
  )
  .handler(async ({ data, context }) => {
    const course = await ownedCourse(context, data.course_id);
    const sr = context.getBase44().asServiceRole;
    const existing = await sr.entities.Attendance.filter({ course_id: course.id, date: data.date });
    const updates = [];
    const creates = [];
    for (const entry of data.entries) {
      const prev = existing.find((x) => x.student_id === entry.student_id);
      if (prev) updates.push({ id: prev.id, status: entry.status, notes: entry.notes || "" });
      else
        creates.push({
          course_id: course.id,
          course_title: course.title,
          teacher_id: course.teacher_id || "",
          student_id: entry.student_id,
          student_name: entry.student_name || "",
          date: data.date,
          status: entry.status,
          notes: entry.notes || "",
        });
    }
    if (updates.length) await sr.entities.Attendance.bulkUpdate(updates);
    if (creates.length) await sr.entities.Attendance.bulkCreate(creates);
    return { ok: true, saved: data.entries.length };
  });

export const listMyAttendance = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const records = await context.getBase44().asServiceRole.entities.Attendance.filter({ student_id: context.user.id });
    return records.sort((a, b) => (a.date < b.date ? 1 : -1));
  });

// Saved positions may be null when an element was never placed.
const CertPos = z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).nullish();

const CertBlocks = z
  .array(
    z.object({
      text: z.string().max(1000),
      font: z.string().max(60).optional(),
      size: z.number().min(8).max(72).optional(),
      align: z.enum(["right", "center", "left"]).optional(),
      bold: z.boolean().optional(),
      color: z.string().max(20).optional(),
      x: z.number().min(0).max(100).nullish(),
      y: z.number().min(0).max(100).nullish(),
      w: z.number().min(10).max(100).nullish(),
    }),
  )
  .max(40)
  .optional();

const CertificateInput = z.object({
  student_id: z.string().max(100).optional(),
  student_name: z.string().max(200).optional(),
  kind: z.enum(["certificate", "ijazah", "attendance", "passing", "appreciation"]),
  title: z.string().min(1).max(200),
  template: z.enum(["classic", "royal", "modern", "minimal"]).optional(),
  design_url: z.string().max(600).optional(),
  content_blocks: CertBlocks,
  period: z.string().max(150).optional(),
  period_intro: z.string().max(200).optional(),
  period_from: z.string().max(80).optional(),
  period_to: z.string().max(80).optional(),
  period_size: z.number().min(8).max(60).optional(),
  show_period: z.boolean().optional(),
  program_name: z.string().max(200).optional(),
  show_program: z.boolean().optional(),
  sanad: z.string().max(20000).optional(),
  grade: z.string().max(100).optional(),
  percentage: z.string().max(30).optional(),
  course_id: z.string().max(100).optional(),
  course_title: z.string().max(200).optional(),
  recipient_title: z.string().max(60).optional(),
  show_student: z.boolean().optional(),
  show_issued_by: z.boolean().optional(),
  issued_date: z.string().max(40).optional(),
  issued_by: z.string().max(200).optional(),
  issued_by_title: z.string().max(100).optional(),
  issued_by_size: z.number().min(8).max(80).optional(),
  issued_by_title_size: z.number().min(8).max(80).optional(),
  student_font: z.string().max(60).optional(),
  student_size: z.number().min(8).max(120).optional(),
  student_color: z.string().max(20).optional(),
  logo_url: z.string().max(600).optional(),
  logo_size: z.number().min(20).max(300).optional(),
  show_logo: z.boolean().optional(),
  notes: z.string().max(1000).optional(),
  fields: z.array(z.object({ label: z.string().max(150), value: z.string().max(600) })).max(30).optional(),
  signatures: z
    .array(
      z.object({
        name: z.string().max(200),
        role: z.string().max(200).optional(),
        x: z.number().min(0).max(100).nullish(),
        y: z.number().min(0).max(100).nullish(),
      }),
    )
    .max(10)
    .optional(),
  stamps: z
    .array(
      z.object({
        name: z.string().max(200).optional(),
        file_uri: z.string().max(600),
        x: z.number().min(0).max(100).nullish(),
        y: z.number().min(0).max(100).nullish(),
      }),
    )
    .max(10)
    .optional(),
  attachments: z.array(z.object({ name: z.string().max(200), file_uri: z.string().max(600) })).max(20).optional(),
  layout: z
    .object({
      issued_by: CertPos,
      issued_date: CertPos,
      period: CertPos,
      program: CertPos,
      serial: CertPos,
      student_name: CertPos,
      logo: CertPos,
    })
    .optional(),
});

export const saveCertificate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(CertificateInput.extend({ id: z.string().optional() }))
  .handler(async ({ data: { id, ...patch }, context }) => {
    assertAdmin(context);
    const sr = context.getBase44().asServiceRole;
    const certificates = sr.entities.Certificate;
    // لا تصدر شهادة الدورة إلا بعد وصول تقييم الطالبة لها.
    if (patch.course_id && patch.student_id) {
      const evaluations = await sr.entities.CourseEvaluation.filter({
        course_id: patch.course_id,
        student_id: patch.student_id,
      });
      if (!evaluations.length) {
        throw Object.assign(new Error("لم يصل تقييم هذه الدورة بعد، ولا تصدر الشهادة قبل التقييم"), { status: 409 });
      }
    }
    if (id) return certificates.update(id, patch);
    const year = new Date().getFullYear();
    const serial = `IJZ-${year}-${String(Date.now()).slice(-5)}`;
    const created = await certificates.create({ ...patch, serial });
    try {
      const users = await sr.entities.User.list();
      const student = users.find((u) => u.id === patch.student_id);
      await sendTemplate(sr, student?.email, "CertificateIssued", {
        first_name: (patch.student_name || student?.full_name || "").split(" ")[0] || "الطالبة",
        kind_label: certKindLabel(patch.kind),
        title: patch.title || "",
        serial,
        issued_date: patch.issued_date || new Date().toISOString().slice(0, 10),
        verify_url: `${APP_URL}/verify`,
      });
    } catch {
      /* البريد لا يوقف الإصدار */
    }
    return created;
  });

export const listCertificates = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context);
    return context.getBase44().asServiceRole.entities.Certificate.list("-created_date", 300);
  });

export const listMyCertificates = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) =>
    context.getBase44().asServiceRole.entities.Certificate.filter({ student_id: context.user.id }),
  );

export const deleteCertificate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    await context.getBase44().asServiceRole.entities.Certificate.delete(data.id);
    return { ok: true };
  });

const CertKind = z.enum(["ijazah", "attendance", "passing", "appreciation", "certificate"]);

export const listCertificateTemplates = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context);
    return context.getBase44().asServiceRole.entities.CertificateTemplate.list("-created_date", 50);
  });

export const saveCertificateTemplate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ kind: CertKind, design_url: z.string().max(600).optional() }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const templates = context.getBase44().asServiceRole.entities.CertificateTemplate;
    const existing = await templates.filter({ kind: data.kind });
    const row = existing[0];
    if (row) return templates.update(row.id, { design_url: data.design_url || "" });
    return templates.create({ kind: data.kind, design_url: data.design_url || "" });
  });

// Pinned designs per certificate type, used when a certificate has no design of its own.
export const getCertificateDesigns = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const rows = await context.getBase44().asServiceRole.entities.CertificateTemplate.list("-created_date", 50);
    return Object.fromEntries(rows.filter((r) => r.design_url).map((r) => [r.kind, r.design_url]));
  });

// Default positions shared by every certificate type, so they don't have to be redone each time.
export const getCertificatePositions = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const rows = await context.getBase44().asServiceRole.entities.CertificateTemplate.list("-created_date", 50);
    const row = rows.find((r) => r.layout && r.layout.logo) || rows.find((r) => r.layout);
    if (!row) return null;
    return {
      layout: row.layout || {},
      logo_size: row.logo_size || 90,
      show_logo: row.show_logo !== false,
      issued_by_size: row.issued_by_size || 14,
      issued_by_title_size: row.issued_by_title_size || 10,
    };
  });

const CertPositionsInput = z.object({
  layout: z.object({
    logo: CertPos,
    student_name: CertPos,
    issued_by: CertPos,
    issued_date: CertPos,
    period: CertPos,
    program: CertPos,
    percentage: CertPos,
    serial: CertPos,
  }),
  logo_size: z.number().min(20).max(300).optional(),
  show_logo: z.boolean().optional(),
  issued_by_size: z.number().min(8).max(80).optional(),
  issued_by_title_size: z.number().min(8).max(80).optional(),
});

export const saveCertificatePositions = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(CertPositionsInput)
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const templates = context.getBase44().asServiceRole.entities.CertificateTemplate;
    const rows = await templates.list("-created_date", 50);
    const patch = {
      layout: data.layout,
      logo_size: data.logo_size,
      show_logo: data.show_logo,
      issued_by_size: data.issued_by_size,
      issued_by_title_size: data.issued_by_title_size,
    };
    for (const kind of ["ijazah", "attendance", "passing", "appreciation", "certificate"]) {
      const row = rows.find((r) => r.kind === kind);
      if (row) await templates.update(row.id, patch);
      else await templates.create({ kind, ...patch });
    }
    return { ok: true };
  });

// Full default template per certificate kind: body blocks, period wording, styles and positions.
const KindTemplateInput = z.object({
  kind: CertKind,
  title: z.string().max(200).optional(),
  template: z.enum(["classic", "royal", "modern", "minimal"]).optional(),
  content_blocks: CertBlocks,
  period_intro: z.string().max(200).optional(),
  period_from: z.string().max(80).optional(),
  period_to: z.string().max(80).optional(),
  period_size: z.number().min(8).max(60).optional(),
  student_font: z.string().max(60).optional(),
  student_size: z.number().min(8).max(120).optional(),
  student_color: z.string().max(20).optional(),
  layout: z
    .object({
      logo: CertPos,
      student_name: CertPos,
      issued_by: CertPos,
      issued_date: CertPos,
      period: CertPos,
      program: CertPos,
      percentage: CertPos,
      serial: CertPos,
    })
    .optional(),
  logo_size: z.number().min(20).max(300).optional(),
  show_logo: z.boolean().optional(),
  issued_by_size: z.number().min(8).max(80).optional(),
  issued_by_title_size: z.number().min(8).max(80).optional(),
  show_period: z.boolean().optional(),
  program_name: z.string().max(200).optional(),
  show_program: z.boolean().optional(),
  recipient_title: z.string().max(60).optional(),
  show_student: z.boolean().optional(),
  show_issued_by: z.boolean().optional(),
});

const TEMPLATE_FIELDS = [
  "title",
  "template",
  "content_blocks",
  "period_intro",
  "period_from",
  "period_to",
  "period_size",
  "show_period",
  "program_name",
  "show_program",
  "recipient_title",
  "show_student",
  "show_issued_by",
  "student_font",
  "student_size",
  "student_color",
  "layout",
  "logo_size",
  "show_logo",
  "issued_by_size",
  "issued_by_title_size",
];

export const getCertificateKindTemplate = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ kind: CertKind }))
  .handler(async ({ data, context }) => {
    const rows = await context.getBase44().asServiceRole.entities.CertificateTemplate.list("-created_date", 50);
    const row = rows.find((r) => r.kind === data.kind) || {};
    const shared = rows.find((r) => r.layout && r.layout.logo) || rows.find((r) => r.layout) || {};
    const out = {};
    for (const key of TEMPLATE_FIELDS) {
      const value = row[key] ?? shared[key];
      if (value !== undefined && value !== null) out[key] = value;
    }
    return out;
  });

export const saveCertificateKindTemplate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(KindTemplateInput)
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const { kind, ...patch } = data;
    const templates = context.getBase44().asServiceRole.entities.CertificateTemplate;
    const rows = await templates.list("-created_date", 50);
    const row = rows.find((r) => r.kind === kind);
    if (row) return templates.update(row.id, patch);
    return templates.create({ kind, ...patch });
  });

const VolunteerAttachments = z
  .array(z.object({ name: z.string().max(200), file_uri: z.string().max(600) }))
  .max(8)
  .optional();

export const getMyVolunteerApplication = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const rows = await context.getBase44().asServiceRole.entities.VolunteerRequest.filter({ created_by_id: context.user.id });
    return rows[0] || null;
  });

export const submitVolunteerApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      full_name: z.string().min(1).max(150),
      email: z.string().email().max(200),
      phone: z.string().max(40).optional(),
      area: z.enum(["teaching", "admin", "media", "design", "tech", "other"]),
      availability: z.string().max(300).optional(),
      experience: z.string().max(3000).optional(),
      attachments: VolunteerAttachments,
    }),
  )
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const existing = await sr.entities.VolunteerRequest.filter({ created_by_id: context.user.id });
    if (existing.length) throw Object.assign(new Error("لديك طلب تطوع مسجّل بالفعل"), { status: 409 });
    return context.getBase44().entities.VolunteerRequest.create({ ...data, status: "pending" });
  });

export const updateVolunteerApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ experience: z.string().max(3000).optional(), attachments: VolunteerAttachments }))
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const rows = await sr.entities.VolunteerRequest.filter({ created_by_id: context.user.id });
    const row = rows[0];
    if (!row) throw Object.assign(new Error("لا يوجد طلب تطوع"), { status: 404 });
    return sr.entities.VolunteerRequest.update(row.id, {
      experience: data.experience ?? row.experience ?? "",
      attachments: data.attachments ?? row.attachments ?? [],
    });
  });

export const reviewVolunteer = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string(), action: z.enum(["approve", "reject"]) }))
  .handler(async ({ data, context }) => {
    assertAdmin(context);
    const sr = context.getBase44().asServiceRole;
    const row = await sr.entities.VolunteerRequest.update(data.id, {
      status: data.action === "approve" ? "approved" : "rejected",
      reviewed_date: new Date().toISOString(),
    });
    if (data.action === "approve") {
      await sendTemplate(sr, row?.email, "VolunteerApproved", {
        first_name: (row?.full_name || "").split(" ")[0] || "المتطوعة",
        area: VOLUNTEER_AREAS[row?.area] || row?.area || "التطوع",
        app_url: APP_URL,
      });
    }
    return { ok: true };
  });

// Public verification: an exact serial is required and only official document fields are returned.
export const verifyCertificate = createServerFn({ method: "POST" })
  .validator(z.object({ serial: z.string().trim().min(4).max(40) }))
  .handler(async ({ data, context }) => {
    const serial = data.serial.trim().toUpperCase();
    const rows = await context.getBase44().asServiceRole.entities.Certificate.filter({ serial });
    const c = rows[0];
    if (!c) return null;
    return {
      serial: c.serial,
      kind: c.kind,
      title: c.title,
      student_name: c.student_name || "",
      period: c.period || "",
      grade: c.grade || "",
      sanad: c.sanad || "",
      issued_by: c.issued_by || "",
      issued_date: c.issued_date || "",
    };
  });

const toMap = (rows = []) => {
  const out = {};
  for (const r of rows) {
    const k = r.status ?? r.kind ?? r.course_id ?? r._id ?? r.id;
    out[k] = (out[k] || 0) + (r.count || 0);
  }
  return out;
};

export const listReports = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    assertAdmin(context);
    const sr = context.getBase44().asServiceRole;
    const [users, courses, enrollmentRows, attendanceRows, certificateRows, presentRows, absentRows, lateRows, excusedRows] = await Promise.all([
      sr.entities.User.list(),
      sr.entities.Course.list("-created_date", 200),
      sr.entities.Enrollment.aggregate({ groupBy: "status" }),
      sr.entities.Attendance.aggregate({ groupBy: "status" }),
      sr.entities.Certificate.aggregate({ groupBy: "kind" }),
      sr.entities.Attendance.aggregate({ query: { status: "present" }, groupBy: "course_id" }),
      sr.entities.Attendance.aggregate({ query: { status: "absent" }, groupBy: "course_id" }),
      sr.entities.Attendance.aggregate({ query: { status: "late" }, groupBy: "course_id" }),
      sr.entities.Attendance.aggregate({ query: { status: "excused" }, groupBy: "course_id" }),
    ]);

    const enrollments = toMap(enrollmentRows?.rows);
    const attendance = toMap(attendanceRows?.rows);
    const certificates = toMap(certificateRows?.rows);
    const present = toMap(presentRows?.rows);
    const absent = toMap(absentRows?.rows);
    const late = toMap(lateRows?.rows);
    const excused = toMap(excusedRows?.rows);

    return {
      totals: {
        members: users.length,
        courses: courses.length,
        open_courses: courses.filter((c) => c.status === "open").length,
        approved_enrollments: enrollments.approved || 0,
        pending_enrollments: enrollments.pending || 0,
        certificates: Object.values(certificates).reduce((a, b) => a + b, 0),
      },
      enrollments: { approved: enrollments.approved || 0, pending: enrollments.pending || 0, rejected: enrollments.rejected || 0 },
      attendance: { present: attendance.present || 0, absent: attendance.absent || 0, late: attendance.late || 0, excused: attendance.excused || 0 },
      certificates: { certificate: certificates.certificate || 0, ijazah: certificates.ijazah || 0 },
      courses: courses
        .map((c) => ({
          id: c.id,
          title: c.title,
          teacher_name: c.teacher_name || "",
          present: present[c.id] || 0,
          absent: absent[c.id] || 0,
          late: late[c.id] || 0,
          excused: excused[c.id] || 0,
        }))
        .filter((c) => c.present + c.absent + c.late + c.excused > 0),
    };
  });