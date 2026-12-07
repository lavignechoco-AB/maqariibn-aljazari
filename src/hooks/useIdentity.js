import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { DEFAULT_IDENTITY, DEFAULT_PROGRAMS } from "@/lib/defaultContent";

export default function useIdentity() {
  const [state, setState] = useState({ identity: DEFAULT_IDENTITY, programs: DEFAULT_PROGRAMS, record: null, loading: true });

  const refresh = useCallback(async () => {
    const [ids, progs] = await Promise.all([
      base44.entities.SiteIdentity.list("-created_date", 1),
      base44.entities.Program.list("order", 100),
    ]);
    const rec = (ids.items || ids)[0] || null;
    const list = progs.items || progs;
    setState({
      identity: rec ? { ...DEFAULT_IDENTITY, ...rec } : DEFAULT_IDENTITY,
      programs: list.length || rec ? list : DEFAULT_PROGRAMS,
      record: rec,
      loading: false,
    });
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  return { ...state, refresh };
}