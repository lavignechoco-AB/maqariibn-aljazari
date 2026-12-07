import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

export default function ProgramsCard({ programs, current }) {
  const active = current ? programs.find((p) => p.title === current) : null;
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary"><BookOpen className="h-5 w-5 text-accent" />{active ? "برنامجي" : "برامج المعهد"}</h2>
      {active ? (
        <div className="mt-3">
          <p className="font-medium">{active.title}</p>
          <p className="mt-1 text-sm leading-loose text-muted-foreground">{active.description}</p>
        </div>
      ) : (
        <ul className="mt-3 space-y-2 text-sm">
          {programs.map((p) => (
            <li key={p.id || p.title} className="rounded-xl bg-secondary/60 px-3 py-2">{p.title}</li>
          ))}
        </ul>
      )}
      <Link to="/about" className="mt-4 inline-block text-sm font-medium text-primary underline underline-offset-4">تفاصيل البرامج</Link>
    </div>
  );
}