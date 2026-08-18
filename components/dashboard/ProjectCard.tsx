"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, Copy, Film, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SafeImage } from "@/components/shared/SafeImage";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { formatDuration, formatRelativeTime, sumSceneDuration } from "@/lib/format";
import { useStudioStore } from "@/lib/store";
import type { Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  const router = useRouter();
  const duplicateProject = useStudioStore((state) => state.duplicateProject);
  const deleteProject = useStudioStore((state) => state.deleteProject);
  const renameProject = useStudioStore((state) => state.renameProject);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [title, setTitle] = useState(project.title);
  const cover = project.scenes.find((scene) => scene.photo.url)?.photo;
  const duration = sumSceneDuration(project.scenes);

  return (
    <>
      <Link
        href={`/projects/${project.id}`}
        className="group block rounded-2xl border border-stone-200 bg-card p-3 shadow-[0_1px_0_rgba(28,25,23,0.04)] transition-all hover:-translate-y-0.5 hover:border-stone-300"
      >
        <div className="relative overflow-hidden rounded-xl">
          <SafeImage
            src={cover?.url ?? null}
            alt={cover?.alt || project.title}
            className="aspect-video w-full"
          />
          <div className="absolute top-2 right-2" onClick={(event) => event.preventDefault()}>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="secondary"
                    size="icon-sm"
                    className="opacity-0 shadow-sm group-hover:opacity-100"
                    aria-label="Дії з проєктом"
                  />
                }
              >
                <MoreHorizontal />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-44">
                <DropdownMenuItem onClick={() => router.push(`/projects/${project.id}`)}>
                  <Film /> Відкрити
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    duplicateProject(project.id);
                    toast.success("Проєкт скопійовано");
                  }}
                >
                  <Copy /> Дублювати
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setTitle(project.title);
                    setRenameOpen(true);
                  }}
                >
                  <Pencil /> Перейменувати
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
                  <Trash2 /> Видалити
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="mt-3 space-y-2 px-1 pb-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-sm font-medium leading-snug">{project.title}</h3>
            <StatusBadge status={project.status} />
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span>{project.scenes.length} сцен</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3" />
              {formatDuration(duration)}
            </span>
            <span>{formatRelativeTime(project.updatedAt)}</span>
          </div>
        </div>
      </Link>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Перейменувати проєкт</DialogTitle>
          </DialogHeader>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameOpen(false)}>
              Скасувати
            </Button>
            <Button
              onClick={() => {
                renameProject(project.id, title);
                setRenameOpen(false);
                toast.success("Назву оновлено");
              }}
              disabled={!title.trim()}
            >
              Зберегти
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити проєкт?</AlertDialogTitle>
            <AlertDialogDescription>
              «{project.title}» буде видалено з цього браузера. Скасувати дію не можна.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                deleteProject(project.id);
                toast.success("Проєкт видалено");
              }}
            >
              Видалити
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
