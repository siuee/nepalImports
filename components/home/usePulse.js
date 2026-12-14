"use client";
import { useEffect, useState } from "react";
let pending;
export function usePulse() {
  const [data,setData] = useState(null);
  useEffect(() => {
    let cancelled = false;
    pending ??= fetch("/api/live/pulse").then(r => r.json()).catch(() => ({}))
      .finally(() => { pending = null; });
    pending.then(value => { if (!cancelled) setData(value); });
    return () => { cancelled = true; };
  }, []);
  return data;
}
