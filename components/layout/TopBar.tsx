"use client";

import { useEffect, useState } from "react";
import { formatSavedAt } from "@/lib/format";
import { useStudioStore } from "@/lib/store";

export function TopBar({
  title,
  action,
}: {
  title?: string;
  action?: React.ReactNode;
}) {
  const lastSavedAt = useStudioStore((state) => state.lastSavedAt);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 5000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-stone-200 bg-[var(--card)] px-4">
      <h1 className="truncate text-sm font-medium text-foreground/80">{title}</h1>
      <div className="flex items-center gap-3">
        <p className="hidden text-xs text-muted-foreground sm:block">
          {formatSavedAt(lastSavedAt, now)}
        </p>
        {action}
      </div>
    </header>
  );
}
