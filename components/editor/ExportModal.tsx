"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Film } from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { formatDuration, slugifyFilename, sumSceneDuration } from "@/lib/format";
import { buildEditDecisionList, downloadTextFile, estimateFileSizeLabel, sleep } from "@/lib/mock";
import { useStudioStore } from "@/lib/store";
import type { Project } from "@/lib/types";

const STEPS = [
  { at: 20, label: "Підготовка сцен" },
  { at: 55, label: "Накладання озвучки" },
  { at: 85, label: "Музика і зум" },
  { at: 100, label: "Фінальний файл" },
];

export function ExportModal({
  project,
  open,
  onOpenChange,
}: {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const setExportState = useStudioStore((state) => state.setExportState);
  const [progress, setProgress] = useState(project.export.progress);
  const abortRef = useRef<AbortController | null>(null);

  const startRender = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const total = sumSceneDuration(project.scenes);
    const fileName = `${slugifyFilename(project.title)}.mp4`;
    const fileSizeLabel = estimateFileSizeLabel(total, project.export.resolution);
    setProgress(0);
    setExportState(project.id, {
      status: "rendering",
      progress: 0,
      fileName,
      fileSizeLabel,
    });
    const totalMs = 4000 + Math.random() * 3000;
    const started = Date.now();
    try {
      while (Date.now() - started < totalMs) {
        await sleep(80, controller.signal);
        const next = Math.min(99, Math.round(((Date.now() - started) / totalMs) * 100));
        setProgress(next);
        setExportState(project.id, { status: "rendering", progress: next, fileName, fileSizeLabel });
      }
      setProgress(100);
      setExportState(
        project.id,
        { status: "ready", progress: 100, fileName, fileSizeLabel },
        true,
      );
      toast.success("Відео зібрано");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setExportState(project.id, { status: "error" });
      toast.error("Не вдалося зібрати відео");
    }
  };

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      return;
    }
    if (project.export.status === "ready") return;
    const timer = window.setTimeout(() => {
      void startRender();
    }, 0);
    return () => {
      window.clearTimeout(timer);
      abortRef.current?.abort();
    };
    // start only when the modal opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const currentStep =
    STEPS.find((step) => progress < step.at)?.label ?? STEPS[STEPS.length - 1].label;
  const ready = project.export.status === "ready" || progress >= 100;
  const fileName = project.export.fileName ?? `${slugifyFilename(project.title)}.mp4`;
  const size = project.export.fileSizeLabel ?? estimateFileSizeLabel(sumSceneDuration(project.scenes), project.export.resolution);

  const download = () => {
    const fresh = useStudioStore.getState().getProject(project.id) ?? project;
    downloadTextFile(`${fileName}.txt`, buildEditDecisionList(fresh));
    toast.success("Завантаження почалось");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Збір відео</DialogTitle>
          <DialogDescription>
            MVP: замість mp4 зберігається монтажний лист. Рендер підключимо пізніше.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <p className="text-sm">{ready ? "Файл готовий" : currentStep}</p>
          <Progress value={progress} className="w-full">
            <span className="sr-only">{progress}%</span>
          </Progress>
          <p className="text-xs text-muted-foreground">{progress}%</p>
          {ready && (
            <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-muted/50 p-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Film className="size-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{fileName}</p>
                <p className="text-xs text-muted-foreground">
                  {size} · {formatDuration(sumSceneDuration(project.scenes))} · {project.export.resolution}
                </p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Закрити
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => void startRender()}>
              Зібрати ще раз
            </Button>
            <Button onClick={download} disabled={!ready}>
              <Download /> Завантажити відео
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
