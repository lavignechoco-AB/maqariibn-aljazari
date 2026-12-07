import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listMyAttendance } from "@/lib/server-fns";
import AttendanceLog from "@/components/member/AttendanceLog";

export default function MyAttendance() {
  const fetchMine = useServerFn(listMyAttendance);
  const [records, setRecords] = useState([]);

  const load = useCallback(async () => { setRecords(await fetchMine()); }, [fetchMine]);
  useEffect(() => { load(); }, [load]);

  return <AttendanceLog records={records} title="حضوري" showName={false} />;
}