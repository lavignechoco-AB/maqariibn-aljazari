import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listMyCertificates } from "@/lib/server-fns";
import { certKindLabel } from "@/lib/certificateTemplates";
import CertificateView from "@/components/member/CertificateView";

export default function MyCertificates() {
  const fetchMine = useServerFn(listMyCertificates);
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(null);

  const load = useCallback(async () => { setItems(await fetchMine()); }, [fetchMine]);
  useEffect(() => { load(); }, [load]);

  if (!items.length) return null;

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-primary"><Award className="h-5 w-5 text-accent" />شهاداتي وإجازاتي</h2>
      <ul className="mt-3 space-y-2">
        {items.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/50 px-3 py-2">
            <div>
              <p className="font-medium">{c.title}</p>
              <p className="text-xs text-muted-foreground">
                {certKindLabel(c.kind)}{c.issued_date ? ` • ${c.issued_date.replaceAll("-", "/")}` : ""}
              </p>
            </div>
            <Button size="sm" variant="outline" className="border-primary/30 text-primary" onClick={() => setActive(c)}>عرض</Button>
          </li>
        ))}
      </ul>
      <CertificateView record={active} open={!!active} onOpenChange={(o) => !o && setActive(null)} />
    </div>
  );
}