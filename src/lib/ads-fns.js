import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const Category = z.enum(["hifz", "mutoon", "qiraat", "programs", "admission", "results"]);

const CATEGORY_LABELS = {
  hifz: "دورات الحفظ والتلاوة",
  mutoon: "دورات المتون العلمية",
  qiraat: "دورات القراءات والإجازات",
  programs: "البرامج والفعاليات",
  admission: "التسجيل والقبول",
  results: "نتائج البرامج والأنشطة",
};

const ACTIONS = {
  review: "بدء المراجعة",
  approve: "حفظ دون نشر",
  publish: "اعتماد ونشر",
  reject: "رفض",
  return: "إعادة للتعديل",
  archive: "أرشفة وإنهاء",
};

const AdInput = z.object({
  title: z.string().min(1).max(200),
  category: Category,
  department: z.string().max(120).optional(),
  description: z.string().max(3000).optional(),
  objectives: z.string().max(2000).optional(),
  teacher_name: z.string().max(150).optional(),
  image_url: z.string().max(600).optional(),
  registration_start: z.string().max(20).optional(),
  registration_end: z.string().max(20).optional(),
  start_date: z.string().max(20).optional(),
  end_date: z.string().max(20).optional(),
  study_days: z.string().max(120).optional(),
  time: z.string().max(120).optional(),
  seats: z.number().min(0).max(1000).optional(),
  show_seats: z.boolean().optional(),
  audience: z.string().max(300).optional(),
  requirements: z.string().max(1500).optional(),
  level: z.string().max(120).optional(),
  registration_url: z.string().max(600).optional(),
  zoom_link: z.string().max(600).optional(),
  contact: z.string().max(300).optional(),
  extra_info: z.string().max(2000).optional(),
  template_id: z.string().max(100).optional(),
  template_name: z.string().max(200).optional(),
  canva_design_url: z.string().max(600).optional(),
  canva_edit_url: z.string().max(600).optional(),
  canva_design_id: z.string().max(200).optional(),
  canva_version: z.string().max(60).optional(),
});

const today = () => new Date().toISOString().slice(0, 10);

async function actor(context) {
  const sr = context.getBase44().asServiceRole;
  const users = await sr.entities.User.list();
  const me = users.find((u) => u.id === context.user.id);
  const member_role = me?.member_role || null;
  const isAdmin = context.user.role === "admin";
  return {
    id: context.user.id,
    full_name: me?.full_name || context.user.full_name || context.user.email || "",
    isAdmin,
    canEdit: isAdmin || ["supervisor", "director"].includes(member_role),
  };
}

export const listAds = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const me = await actor(context);
    if (!me.canEdit) throw Object.assign(new Error("Forbidden"), { status: 403 });
    const ads = await context.getBase44().asServiceRole.entities.CourseAd.list("-updated_date", 300);
    return { ads: ads.items || ads, isAdmin: me.isAdmin, name: me.full_name };
  });

export const saveAd = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(AdInput.extend({ id: z.string().optional() }))
  .handler(async ({ data: { id, ...patch }, context }) => {
    const me = await actor(context);
    if (!me.canEdit) throw Object.assign(new Error("Forbidden"), { status: 403 });
    const sr = context.getBase44().asServiceRole;
    const ads = sr.entities.CourseAd;

    if (id) {
      const existing = await ads.get(id);
      if (!existing) throw Object.assign(new Error("الإعلان غير موجود"), { status: 404 });
      if (!me.isAdmin && existing.created_by_id !== me.id) throw Object.assign(new Error("Forbidden"), { status: 403 });
      if (!me.isAdmin && !["draft", "rejected"].includes(existing.status)) {
        throw Object.assign(new Error("لا يمكن تعديل إعلان قيد الاعتماد أو منشور"), { status: 409 });
      }
      return ads.update(id, { ...patch, status: "draft", rejection_reason: "" });
    }

    return ads.create({ ...patch, status: "draft", created_by_name: me.full_name });
  });

export const submitAd = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await actor(context);
    if (!me.canEdit) throw Object.assign(new Error("Forbidden"), { status: 403 });
    const sr = context.getBase44().asServiceRole;
    const ad = await sr.entities.CourseAd.get(data.id);
    if (!ad) throw Object.assign(new Error("الإعلان غير موجود"), { status: 404 });
    if (!me.isAdmin && ad.created_by_id !== me.id) throw Object.assign(new Error("Forbidden"), { status: 403 });
    if (!["draft", "rejected"].includes(ad.status)) {
      throw Object.assign(new Error("الإعلان مُرسل بالفعل"), { status: 409 });
    }
    return sr.entities.CourseAd.update(data.id, {
      status: "pending",
      rejection_reason: "",
      reviews: [
        ...(ad.reviews || []),
        { at: new Date().toISOString(), by_name: me.full_name, action: "أرسل للاعتماد", note: "" },
      ],
    });
  });

export const reviewAd = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string(),
      action: z.enum(["review", "approve", "publish", "reject", "return", "archive"]),
      note: z.string().max(1000).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const me = await actor(context);
    if (!me.canEdit) throw Object.assign(new Error("Forbidden"), { status: 403 });
    const sr = context.getBase44().asServiceRole;
    const ads = sr.entities.CourseAd;
    const ad = await ads.get(data.id);
    if (!ad) throw Object.assign(new Error("الإعلان غير موجود"), { status: 404 });
    if (data.action === "reject" && !data.note) {
      throw Object.assign(new Error("يرجى توضيح سبب الرفض"), { status: 400 });
    }

    const log = [
      ...(ad.reviews || []),
      { at: new Date().toISOString(), by_name: me.full_name, action: ACTIONS[data.action], note: data.note || "" },
    ];

    if (data.action === "archive") {
      if (!me.isAdmin) throw Object.assign(new Error("Forbidden"), { status: 403 });
      return ads.update(ad.id, { status: "ended", reviews: log });
    }
    if (data.action === "review") return ads.update(ad.id, { status: "reviewing", reviews: log });
    if (data.action === "return") return ads.update(ad.id, { status: "draft", reviews: log });
    if (data.action === "reject") {
      return ads.update(ad.id, { status: "rejected", rejection_reason: data.note, reviews: log });
    }
    if (data.action === "approve") return ads.update(ad.id, { status: "approved", rejection_reason: "", reviews: log });

    // publish: link (or create) the real course record, then publish the ad.
    const courseData = {
      title: ad.title,
      program: CATEGORY_LABELS[ad.category] || ad.department || "",
      description: [ad.description, ad.objectives ? `الأهداف: ${ad.objectives}` : ""].filter(Boolean).join("\n\n"),
      teacher_name: ad.teacher_name || "",
      schedule: [ad.study_days, ad.time].filter(Boolean).join(" — "),
      start_date: ad.start_date || "",
      capacity: ad.seats || undefined,
      zoom_link: ad.zoom_link || "",
      status: "open",
    };
    let course_id = ad.course_id;
    if (course_id) await sr.entities.Course.update(course_id, courseData).catch(() => null);
    else course_id = (await sr.entities.Course.create(courseData)).id;

    return ads.update(ad.id, {
      status: "published",
      course_id,
      published_date: today(),
      rejection_reason: "",
      reviews: log,
    });
  });

export const deleteAd = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await actor(context);
    if (!me.isAdmin) throw Object.assign(new Error("Forbidden"), { status: 403 });
    await context.getBase44().asServiceRole.entities.CourseAd.delete(data.id);
    return { ok: true };
  });

export const archiveAd = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await actor(context);
    if (!me.isAdmin) throw Object.assign(new Error("Forbidden"), { status: 403 });
    return context.getBase44().asServiceRole.entities.CourseAd.update(data.id, { status: "ended" });
  });

// Public catalogue: published ads only, with live registration/seats state.
export const listPublicAds = createServerFn({ method: "GET" })
  .handler(async ({ context }) => {
    const sr = context.getBase44().asServiceRole;
    await sr.entities.CourseAd.updateMany(
      { status: "published", end_date: { $exists: true, $ne: "", $lt: today() } },
      { $set: { status: "ended" } },
    ).catch(() => null);

    const [ads, rows, courses] = await Promise.all([
      sr.entities.CourseAd.list("-created_date", 200),
      sr.entities.Enrollment.aggregate({ query: { status: "approved" }, groupBy: "course_id" }),
      sr.entities.Course.list("-created_date", 200),
    ]);
    const taken = {};
    for (const row of rows?.rows || []) taken[row.course_id] = row.count || 0;
    const closedCourses = new Set(courses.filter((c) => c.status === "closed").map((c) => c.id));

    return ads
      .filter((a) => a.status === "published")
      .map(({ zoom_link, reviews, ...a }) => {
        const seats_taken = a.course_id ? taken[a.course_id] || 0 : 0;
        return {
          ...a,
          seats_taken,
          seats_left: a.seats ? Math.max(0, a.seats - seats_taken) : null,
          registration_closed:
            (a.registration_end ? a.registration_end < today() : false) ||
            (a.seats ? seats_taken >= a.seats : false) ||
            (a.course_id ? closedCourses.has(a.course_id) : false) ||
            a.status === "ended",
        };
      });
  });

export const getPublicAd = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const ad = await sr.entities.CourseAd.get(data.id).catch(() => null);
    if (!ad || !["published", "ended"].includes(ad.status)) return null;

    const [seats_taken, course] = await Promise.all([
      ad.course_id ? sr.entities.Enrollment.count({ course_id: ad.course_id, status: "approved" }) : 0,
      ad.course_id ? sr.entities.Course.get(ad.course_id).catch(() => null) : null,
    ]);
    const ended = ad.status === "ended" || (ad.end_date ? ad.end_date < today() : false);
    const { reviews, zoom_link, ...rest } = ad;

    return {
      ...rest,
      seats_taken,
      seats_left: ad.seats ? Math.max(0, ad.seats - seats_taken) : null,
      registration_closed:
        ended ||
        (ad.registration_end ? ad.registration_end < today() : false) ||
        (ad.seats ? seats_taken >= ad.seats : false) ||
        course?.status === "closed",
    };
  });

export const listTemplates = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const me = await actor(context);
    if (!me.canEdit) throw Object.assign(new Error("Forbidden"), { status: 403 });
    const templates = await context.getBase44().asServiceRole.entities.AdTemplate.list("order", 100);
    return { templates: templates.items || templates, isAdmin: me.isAdmin };
  });

export const saveTemplate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      id: z.string().optional(),
      name: z.string().min(1).max(150),
      category: Category,
      design_url: z.string().max(600).optional(),
      thumbnail_url: z.string().max(600).optional(),
      brand_template_id: z.string().max(200).optional(),
      active: z.boolean().optional(),
      order: z.number().min(0).max(999).optional(),
    }),
  )
  .handler(async ({ data: { id, ...patch }, context }) => {
    const me = await actor(context);
    if (!me.isAdmin) throw Object.assign(new Error("Forbidden"), { status: 403 });
    const templates = context.getBase44().asServiceRole.entities.AdTemplate;
    if (id) return templates.update(id, patch);
    return templates.create(patch);
  });

export const deleteTemplate = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await actor(context);
    if (!me.isAdmin) throw Object.assign(new Error("Forbidden"), { status: 403 });
    await context.getBase44().asServiceRole.entities.AdTemplate.delete(data.id);
    return { ok: true };
  });