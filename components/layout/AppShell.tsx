"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { NewProjectDialog } from "@/components/dashboard/NewProjectDialog";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen min-h-0 bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      <NewProjectDialog />
    </div>
  );
}
