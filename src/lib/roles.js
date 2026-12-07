export const MEMBER_ROLES = [
  { value: "student", label: "طالبة" },
  { value: "teacher", label: "معلمة" },
  { value: "supervisor", label: "مشرفة" },
  { value: "director", label: "مديرة" },
];

export const roleLabel = (value) => MEMBER_ROLES.find((r) => r.value === value)?.label || "بدون عضوية";

export const ROLE_BADGE = {
  student: "bg-secondary text-secondary-foreground",
  teacher: "bg-accent/15 text-accent",
  supervisor: "bg-primary/10 text-primary",
  director: "bg-accent text-accent-foreground",
};