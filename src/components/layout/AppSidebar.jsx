import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { BarChart3, BookOpen, CalendarCheck, Award, FileText, Home, Info, LayoutDashboard, LogOut, Menu, Palette, Users, X, ClipboardList, History, GraduationCap, TrendingUp, HeartHandshake, Megaphone, ClipboardCheck, Presentation } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import useIdentity from "@/hooks/useIdentity";
import Logo from "@/components/site/Logo";

const MAIN = [
  { to: "/dashboard", label: "لوحتي", Icon: LayoutDashboard },
  { to: "/", label: "الرئيسية", Icon: Home },
  { to: "/about", label: "عن المعهد", Icon: Info },
  { to: "/achievements", label: "الإنجازات", Icon: BarChart3 },
];

const ADMIN = [
  { tab: "overview", label: "نظرة عامة", Icon: LayoutDashboard },
  { tab: "requests", label: "الطلبات", Icon: ClipboardList },
  { tab: "members", label: "الأعضاء", Icon: Users },
  { tab: "volunteers", label: "التطوع", Icon: HeartHandshake },
  { tab: "announcements", label: "الإعلانات", Icon: Megaphone },
  { tab: "courses", label: "الدورات", Icon: GraduationCap },
  { tab: "attendance", label: "الحضور", Icon: CalendarCheck },
  { tab: "reports", label: "التقارير", Icon: TrendingUp },
  { tab: "certificates", label: "الشهادات", Icon: Award },
  { tab: "achievements", label: "الإنجازات (إدارة)", Icon: BarChart3 },
  { tab: "identity", label: "الهوية", Icon: Palette },
  { tab: "programs", label: "البرامج", Icon: BookOpen },
  { tab: "versions", label: "النسخ السابقة", Icon: History },
];

const base = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors";
const on = "bg-primary text-primary-foreground";
const off = "text-foreground/75 hover:bg-secondary";

function Content({ onNavigate }) {
  const { user, logout } = useAuth();
  const { identity } = useIdentity();
  const { pathname, search } = useLocation();
  const isAdmin = user?.role === "admin";
  const tab = search?.tab || "overview";

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      <Logo identity={identity} className="mx-auto h-14" />
      <nav className="space-y-1">
        {MAIN.map(({ to, label, Icon }) => (
          <Link key={to} to={to} onClick={onNavigate} className={`${base} ${pathname === to ? on : off}`}>
            <Icon className="h-4 w-4" />{label}
          </Link>
        ))}
        {user?.member_role === "supervisor" && (
          <Link to="/supervisor" onClick={onNavigate} className={`${base} ${pathname === "/supervisor" ? on : off}`}>
            <ClipboardCheck className="h-4 w-4" />لوحة المشرفة
          </Link>
        )}
        {(user?.role === "admin" || user?.member_role === "supervisor") && (
          <Link to="/ads" onClick={onNavigate} className={`${base} ${pathname === "/ads" ? on : off}`}>
            <Presentation className="h-4 w-4" />إعلانات الدورات
          </Link>
        )}
      </nav>
      {isAdmin && (
        <div>
          <p className="mb-2 flex items-center gap-2 px-3 text-xs font-bold text-muted-foreground"><FileText className="h-3 w-3" />لوحة المديرة</p>
          <nav className="space-y-1">
            {ADMIN.map(({ tab: t, label, Icon }) => (
              <Link key={t} to="/admin" search={{ tab: t }} onClick={onNavigate} className={`${base} ${pathname === "/admin" && tab === t ? on : off}`}>
                <Icon className="h-4 w-4" />{label}
              </Link>
            ))}
          </nav>
        </div>
      )}
      <button onClick={() => logout()} className={`${base} mt-auto text-destructive hover:bg-destructive/10`}>
        <LogOut className="h-4 w-4" />تسجيل الخروج
      </button>
    </div>
  );
}

export default function AppSidebar() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-l border-border bg-card lg:block">
        <Content />
      </aside>
      <button onClick={() => setOpen(true)} className="fixed right-3 top-3 z-30 rounded-lg border border-border bg-card p-2 shadow lg:hidden" aria-label="القائمة">
        <Menu className="h-5 w-5 text-primary" />
      </button>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute right-0 top-0 h-full w-64 bg-card shadow-xl">
            <button onClick={() => setOpen(false)} className="absolute left-3 top-3 p-1" aria-label="إغلاق"><X className="h-5 w-5" /></button>
            <Content onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </>
  );
}