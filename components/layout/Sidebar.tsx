"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderOpen, PanelLeft, PawPrint, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useStudioStore } from "@/lib/store";

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useStudioStore((state) => state.sidebarCollapsed);
  const setCollapsed = useStudioStore((state) => state.setSidebarCollapsed);
  const setNewProjectOpen = useStudioStore((state) => state.setNewProjectOpen);

  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col border-r border-stone-200 bg-[var(--sidebar)] transition-[width] duration-200",
        collapsed ? "w-[72px]" : "w-[260px]",
      )}
    >
      <div className={cn("flex items-center gap-2 px-3 py-4", collapsed && "justify-center px-2")}>
        <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <PawPrint className="size-4" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="truncate text-sm font-medium tracking-tight">Animal Stories Studio</p>
            <p className="text-xs text-muted-foreground">Фото · зум · голос</p>
          </div>
        )}
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-2">
        <Link
          href="/"
          className={cn(
            "flex h-9 items-center gap-2 rounded-lg px-2 text-sm transition-colors",
            pathname === "/"
              ? "bg-sidebar-accent text-sidebar-accent-foreground"
              : "text-foreground/80 hover:bg-muted",
            collapsed && "justify-center px-0",
          )}
        >
          <FolderOpen className="size-4 shrink-0" />
          {!collapsed && "Проєкти"}
        </Link>
        <Button
          variant="default"
          className={cn("h-9 justify-start gap-2", collapsed && "justify-center px-0")}
          onClick={() => setNewProjectOpen(true)}
        >
          <Plus className="size-4" />
          {!collapsed && "Новий проєкт"}
        </Button>
      </nav>

      <div className="space-y-3 border-t border-stone-200 p-3">
        {!collapsed && (
          <p className="px-1 text-xs leading-relaxed text-muted-foreground">
            Локальний інструмент · 1 користувач
          </p>
        )}
        <Button
          variant="ghost"
          size="sm"
          className={cn("w-full justify-start", collapsed && "justify-center px-0")}
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Розгорнути бічну панель" : "Згорнути бічну панель"}
        >
          <PanelLeft className="size-4" />
          {!collapsed && "Згорнути"}
        </Button>
      </div>
    </aside>
  );
}
