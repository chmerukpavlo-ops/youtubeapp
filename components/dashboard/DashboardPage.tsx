"use client";

import { useMemo, useState } from "react";
import { PawPrint, Plus, Search } from "lucide-react";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStudioStore } from "@/lib/store";
import type { ProjectStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS: { id: "all" | ProjectStatus; label: string }[] = [
  { id: "all", label: "Усі" },
  { id: "draft", label: "Чернетки" },
  { id: "ready", label: "Готові" },
  { id: "exported", label: "Експортовані" },
];

export function DashboardPage() {
  const hydrated = useStudioStore((state) => state.hydrated);
  const projects = useStudioStore((state) => state.projects);
  const setNewProjectOpen = useStudioStore((state) => state.setNewProjectOpen);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesQuery = !q || project.title.toLowerCase().includes(q);
      const matchesFilter = filter === "all" || project.status === filter;
      return matchesQuery && matchesFilter;
    });
  }, [projects, query, filter]);

  return (
    <>
      <TopBar
        title="Проєкти"
        action={
          <Button onClick={() => setNewProjectOpen(true)}>
            <Plus /> Новий проєкт
          </Button>
        }
      />
      <main className="min-h-0 flex-1 overflow-auto p-6">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-medium tracking-tight">Проєкти</h2>
            <p className="text-sm text-muted-foreground">
              Збирай довгі animal stories: фото, зум, голос, музика.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block max-w-md flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Пошук за назвою"
                className="pl-8"
                aria-label="Пошук проєктів"
              />
            </label>
            <div className="inline-flex rounded-lg bg-muted p-1">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-sm transition-colors",
                    filter === item.id
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {!hydrated ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className="h-64 animate-pulse rounded-2xl border border-stone-200 bg-card"
                />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-card/60 px-6 py-16 text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-accent text-primary">
                <PawPrint className="size-7" />
              </div>
              <h3 className="text-lg font-medium">Ще немає проєктів</h3>
              <p className="mt-1 max-w-md text-sm text-muted-foreground">
                Створи першу історію, розбий її на сцени й зберіть довге відео з фото та повільним
                зумом.
              </p>
              <Button className="mt-5" onClick={() => setNewProjectOpen(true)}>
                <Plus /> Створити перший проєкт
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
