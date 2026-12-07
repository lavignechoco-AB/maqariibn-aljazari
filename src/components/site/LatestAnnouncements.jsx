import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Megaphone, Pin } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

export default function LatestAnnouncements() {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    base44.entities.Announcement.list("-created_date", 20)
      .then((list) => {
        const items = (list.items || list).filter((a) => a.published !== false);
        items.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
        setRows(items.slice(0, 3));
      })
      .catch(() => setRows([]));
  }, []);

  if (!rows.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="flex items-center gap-2 font-heading text-2xl font-bold text-primary">
          <Megaphone className="h-6 w-6 text-accent" />آخر الإعلانات
        </h2>
        <Link to="/announcements" className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
          كل الإعلانات <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {rows.map((a) => (
          <Link key={a.id} to="/announcements" className={`block overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md ${a.pinned ? "border-accent/50" : "border-border"}`}>
            {a.image_url && <Image src={a.image_url} alt={a.title} className="h-36 w-full" />}
            <div className="p-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {a.pinned && <Pin className="h-3 w-3 text-accent" />}
                <span>{a.date ? new Date(a.date).toLocaleDateString("ar-SA") : ""}</span>
              </div>
              <h3 className="mt-2 truncate font-heading font-bold text-primary">{a.title}</h3>
              {a.body && <p className="mt-1 text-sm leading-relaxed text-foreground/75">{a.body.slice(0, 110)}{a.body.length > 110 ? "…" : ""}</p>}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}