"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { SceneCard } from "@/components/editor/SceneCard";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  durationBarTone,
  formatDuration,
  SOFT_MAX_EXPORT_DURATION,
  SOFT_MIN_EXPORT_DURATION,
  sumSceneDuration,
} from "@/lib/format";
import { useStudioStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function SceneList({
  projectId,
  selectedSceneId,
  onSelect,
}: {
  projectId: string;
  selectedSceneId: string | null;
  onSelect: (id: string) => void;
}) {
  const project = useStudioStore((state) =>
    state.projects.find((item) => item.id === projectId),
  );
  const reorderScenes = useStudioStore((state) => state.reorderScenes);
  const addScene = useStudioStore((state) => state.addScene);
  const deleteScene = useStudioStore((state) => state.deleteScene);
  const splitScene = useStudioStore((state) => state.splitScene);
  const mergeSceneWithNext = useStudioStore((state) => state.mergeSceneWithNext);
  const updateScene = useStudioStore((state) => state.updateScene);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  if (!project) return null;
  const total = sumSceneDuration(project.scenes);
  const tone = durationBarTone(total);
  const target = project.targetDurationSec;
  const width = Math.min(100, (total / target) * 100);

  const onDragEnd = (event: DragEndEvent) => {
    if (!event.over) return;
    reorderScenes(projectId, String(event.active.id), String(event.over.id));
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-stone-200 px-4 py-3">
        <h2 className="text-sm font-medium">Сцени ({project.scenes.length})</h2>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            const id = addScene(projectId);
            if (id) onSelect(id);
          }}
        >
          <Plus /> Додати сцену
        </Button>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-2 p-3">
          {project.scenes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 px-4 py-10 text-center text-sm text-muted-foreground">
              Немає сцен. Встав історію ліворуч і натисни «Авторозбиття».
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext
                items={project.scenes.map((scene) => scene.id)}
                strategy={verticalListSortingStrategy}
              >
                {project.scenes.map((scene, index) => (
                  <SceneCard
                    key={scene.id}
                    scene={scene}
                    selected={scene.id === selectedSceneId}
                    onSelect={() => onSelect(scene.id)}
                    onLock={() => updateScene(projectId, scene.id, { locked: !scene.locked })}
                    onSplit={() => splitScene(projectId, scene.id)}
                    onMerge={() => mergeSceneWithNext(projectId, scene.id)}
                    onDelete={() => deleteScene(projectId, scene.id)}
                    onAddBelow={() => {
                      const id = addScene(projectId, scene.order);
                      if (id) onSelect(id);
                    }}
                    canMerge={index < project.scenes.length - 1}
                  />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>
      </ScrollArea>
      <div className="border-t border-stone-200 px-4 py-3">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">
            {formatDuration(total)} / {formatDuration(target)}
          </span>
          <span
            className={cn(
              tone === "ok" && "text-emerald-700",
              tone === "close" && "text-amber-700",
              tone === "far" && "text-red-700",
            )}
          >
            Ціль 10–20 хв
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-stone-200">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              tone === "ok" && "bg-emerald-600",
              tone === "close" && "bg-amber-500",
              tone === "far" && "bg-red-500",
            )}
            style={{ width: `${width}%` }}
          />
        </div>
        <p className="mt-1 text-[11px] text-muted-foreground">
          {total < SOFT_MIN_EXPORT_DURATION
            ? "Закоротко для фінального ролика"
            : total > SOFT_MAX_EXPORT_DURATION
              ? "Довше за цільовий діапазон"
              : "Тривалість у цільовому діапазоні"}
        </p>
      </div>
    </div>
  );
}
