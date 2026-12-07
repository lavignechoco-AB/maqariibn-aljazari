import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

// القناة الرسمية للمعهد على التلغرام
const CHANNEL = "@m_ebnaljazre";
const SITE_URL = "https://maqariibn-aljazari.base44.app/announcements";

const CATS = { general: "عام", courses: "دورات", activities: "أنشطة", other: "أخرى" };

export const sendAnnouncementToTelegram = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") {
      throw Object.assign(new Error("Forbidden"), { status: 403 });
    }
    const { secrets } = await import("base44:runtime");
    const token = secrets.get("TELEGRAM_BOT_TOKEN");
    if (!token) {
      throw Object.assign(new Error("لم يُضبط رمز بوت التلغرام بعد"), { status: 400 });
    }

    const sr = context.getBase44().asServiceRole;
    const announcement = await sr.entities.Announcement.get(data.id);
    if (!announcement) throw Object.assign(new Error("الإعلان غير موجود"), { status: 404 });

    const lines = [`📣 ${announcement.title}`];
    if (announcement.body) lines.push("", announcement.body.trim());
    lines.push("", `التصنيف: ${CATS[announcement.category] || "عام"}`);
    if (announcement.date) lines.push(`التاريخ: ${announcement.date}`);
    lines.push("", `التفاصيل على الموقع: ${SITE_URL}`);

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: CHANNEL, text: lines.join("\n").slice(0, 3900) }),
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok || result.ok === false) {
      throw Object.assign(new Error(result.description || "تعذّر النشر على التلغرام"), { status: 502 });
    }

    await sr.entities.Announcement.update(announcement.id, {
      telegram_sent: true,
      telegram_date: new Date().toISOString(),
    });
    return { ok: true };
  });