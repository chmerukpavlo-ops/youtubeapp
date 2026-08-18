"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStudioStore } from "@/lib/store";

export function NewProjectDialog() {
  const router = useRouter();
  const open = useStudioStore((state) => state.newProjectOpen);
  const setOpen = useStudioStore((state) => state.setNewProjectOpen);
  const createProject = useStudioStore((state) => state.createProject);
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");

  const reset = () => {
    setTitle("");
    setStory("");
  };

  const submit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const project = createProject(trimmed, story.trim());
    toast.success("Проєкт створено");
    setOpen(false);
    reset();
    router.push(`/projects/${project.id}`);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Новий проєкт</DialogTitle>
          <DialogDescription>
            Дай назву історії. Текст можна вставити зараз або пізніше в редакторі.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <label className="grid gap-1.5 text-sm">
            <span>Назва</span>
            <Input
              autoFocus
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ведмідь біля річки"
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  submit();
                }
              }}
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span>
              Історія <span className="text-muted-foreground">(необов’язково)</span>
            </span>
            <Textarea
              value={story}
              onChange={(event) => setStory(event.target.value)}
              placeholder="Встав текст оповіді…"
              className="min-h-32"
            />
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Скасувати
          </Button>
          <Button onClick={submit} disabled={!title.trim()}>
            Створити
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
