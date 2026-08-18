"use client";

import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { countWords, estimateSpeechSec, formatDuration } from "@/lib/format";
import { useStudioStore } from "@/lib/store";

export function StoryPanel({ projectId, storyText }: { projectId: string; storyText: string }) {
  const setStoryText = useStudioStore((state) => state.setStoryText);
  const splitScenes = useStudioStore((state) => state.splitScenes);
  const clearUnlockedScenes = useStudioStore((state) => state.clearUnlockedScenes);
  const scenes = useStudioStore(
    (state) => state.projects.find((project) => project.id === projectId)?.scenes ?? [],
  );
  const words = countWords(storyText);
  const estimate = estimateSpeechSec(storyText);
  const hasScenes = scenes.length > 0;

  const onSplit = () => {
    if (!storyText.trim()) {
      toast.error("Спочатку встав текст історії");
      return;
    }
    const result = splitScenes(projectId);
    toast.success(`Розбито на ${result.count} сцен`);
    if (result.scaled) {
      toast.message("Тривалість підігнана до цілі ~15 хв. Можна скоригувати вручну.");
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-card">
      <div className="border-b border-stone-200 px-4 py-3">
        <h2 className="text-sm font-medium">Історія</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Ціль 10–20 хв. Для 15 хв орієнтир ≈ 2 250 слів.
        </p>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-3 p-4">
          <Textarea
            value={storyText}
            onChange={(event) => setStoryText(projectId, event.target.value)}
            placeholder="Встав повний текст оповіді. Абзаци стануть сценами."
            className="min-h-72 resize-none font-mono text-[13px] leading-6"
            aria-label="Текст історії"
          />
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span>{storyText.length} символів</span>
            <span>·</span>
            <span>{words} слів</span>
            <span>·</span>
            <span>~{formatDuration(estimate)}</span>
          </div>
          {hasScenes && (
            <p className="rounded-lg bg-muted/80 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
              Сцени прив’язані до тексту. Авторозбиття перезапише незаблоковані сцени.
            </p>
          )}
        </div>
      </ScrollArea>
      <div className="flex gap-2 border-t border-stone-200 p-3">
        <Button className="flex-1" variant="secondary" onClick={onSplit}>
          Авторозбиття
        </Button>
        <AlertDialog>
          <AlertDialogTrigger render={<Button variant="outline" />}>
            Очистити сцени
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Очистити незаблоковані сцени?</AlertDialogTitle>
              <AlertDialogDescription>
                Заблоковані сцени залишаться. Інші буде видалено.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Скасувати</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                onClick={() => {
                  clearUnlockedScenes(projectId);
                  toast.success("Незаблоковані сцени очищено");
                }}
              >
                Очистити
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
