import { Send } from "lucide-react";
import { useLang } from "@/lib/i18n";

export const TELEGRAM_URL = "https://t.me/m_ebnaljazre";

// Shared Telegram channel link (announcements are posted there first).
export default function TelegramLink({ variant = "solid", label, className = "" }) {
  const { t } = useLang();
  const styles =
    variant === "ghost"
      ? "border border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
      : "bg-primary text-primary-foreground hover:bg-primary/90";
  return (
    <a
      href={TELEGRAM_URL}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${styles} ${className}`}
    >
      <Send className="h-4 w-4" />
      {label || t("telegram_follow")}
    </a>
  );
}