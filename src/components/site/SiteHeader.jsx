import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Languages, LayoutDashboard, LogIn, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/AuthContext";
import Logo from "@/components/site/Logo";
import useIdentity from "@/hooks/useIdentity";
import { LANGUAGES, useLang } from "@/lib/i18n";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { identity } = useIdentity();
  const { user, navigateToLogin, logout } = useAuth();
  const { lang, setLang, t } = useLang();
  const links = [
    { to: "/", label: t("nav_home") },
    { to: "/announcements", label: t("nav_announcements") },
    { to: "/course-ads", label: t("nav_courses") },
    { to: "/about", label: t("nav_about") },
    { to: "/achievements", label: t("nav_achievements") },
    { to: "/join", label: t("nav_join") },
    { to: "/volunteer", label: t("nav_volunteer") },
  ];
  const panel = user?.role === "admin" ? { to: "/admin", label: t("nav_admin") } : user ? { to: "/dashboard", label: t("nav_dashboard") } : null;

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 backdrop-blur">
      <div className="bg-accent px-4 py-1.5 text-center text-[11px] font-medium text-accent-foreground sm:text-xs">
        {t("notice_women")}
      </div>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-5">
        <Link to="/"><Logo identity={identity} className="h-12" /></Link>
        <nav className="hidden items-center gap-5 lg:flex">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="text-sm font-medium text-foreground/70 transition-colors hover:text-primary" activeProps={{ className: "text-primary" }}>{l.label}</Link>
          ))}
          {panel && (
            <Link to={panel.to} className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
              <LayoutDashboard className="h-4 w-4" />{panel.label}
            </Link>
          )}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-primary"><Languages className="ml-1 h-4 w-4" />{LANGUAGES.find((l) => l.code === lang)?.label}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {LANGUAGES.map((l) => (
                <DropdownMenuItem key={l.code} onClick={() => setLang(l.code)} className={l.code === lang ? "font-bold text-primary" : ""}>{l.label}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {user ? (
            <Button variant="outline" className="border-primary/30 text-primary hover:bg-primary/10" onClick={() => logout()}>
              <LogOut className="ml-2 h-4 w-4" />{t("nav_logout")}
            </Button>
          ) : (
            <Button onClick={() => navigateToLogin()}><LogIn className="ml-2 h-4 w-4" />{t("nav_login")}</Button>
          )}
        </div>
        <button className="rounded-lg p-2 text-primary hover:bg-primary/10 lg:hidden" onClick={() => setOpen(!open)} aria-label={t("nav_menu")}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <div className="space-y-3 border-t border-border px-5 py-4 lg:hidden">
          {links.map((l) => <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block py-1 font-medium">{l.label}</Link>)}
          {panel && <Link to={panel.to} onClick={() => setOpen(false)} className="flex items-center gap-1.5 py-1 font-medium text-primary"><LayoutDashboard className="h-4 w-4" />{panel.label}</Link>}
          <div className="flex flex-wrap gap-2 pt-1">
            {LANGUAGES.map((l) => (
              <button key={l.code} onClick={() => setLang(l.code)} className={`rounded-full border px-3 py-1 text-xs ${l.code === lang ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{l.label}</button>
            ))}
          </div>
          {user ? (
            <Button variant="outline" className="border-primary/30 text-primary" onClick={() => logout()}><LogOut className="ml-2 h-4 w-4" />{t("nav_logout")}</Button>
          ) : (
            <Button onClick={() => navigateToLogin()}><LogIn className="ml-2 h-4 w-4" />{t("nav_login")}</Button>
          )}
        </div>
      )}
    </header>
  );
}