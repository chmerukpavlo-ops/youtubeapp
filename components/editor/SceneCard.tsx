"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Lock,
  LockOpen,
  Merge,
  Plus,
  Scissors,
  Trash2,
  ZoomIn,
} from "lucide-react";
import { SafeImage } from "@/components/shared/SafeImage";
import { Button } from "@/components/ui/button";
import { MOTION_OPTIONS } from "@/lib/constants";
import { formatSceneNumber, formatSecondsLabel } from "@/lib/format";
import type { Scene } from "@/lib/types";
import { cn } from "@/lib/utils";

function statusDot(ok: boolean, label: string) {
  return (
    <span
      title={label}
      className={cn("size-1.5 rounded-full", ok ? "bg-emerald-600" : "bg-stone-300")}
    />
  );
}

export function SceneCard({
  scene,
  selected,
  onSelect,
  onLock,
  onSplit,
  onMerge,
  onDelete,
  onAddBelow,
  canMerge,
}: {
  scene: Scene;
  selected: boolean;
  onSelect: () => void;
  onLock: () => void;
  onSplit: () => void;
  onMerge: () => void;
  onDelete: () => void;
  onAddBelow: () => void;
  canMerge: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: scene.id,
  });
  const motion = MOTION_OPTIONS.find((item) => item.type === scene.motion.type);

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "rounded-xl border bg-card p-2 transition-shadow",
        selected ? "border-primary ring-2 ring-primary/20" : "border-stone-200 hover:border-stone-300",
        isDragging && "z-10 opacity-80 shadow-lg",
      )}
    >
      <button type="button" className="flex w-full gap-3 text-left" onClick={onSelect}>
        <div
          className="flex items-center text-muted-foreground"
          {...attributes}
          {...listeners}
          onClick={(event) => event.stopPropagation()}
          aria-label="Перетягнути сцену"
        >
          <GripVertical className="size-4" />
        </div>
        <div className="w-10 shrink-0 pt-1 font-mono text-xs text-muted-foreground">
          {formatSceneNumber(scene.order)}
        </div>
        <SafeImage
          src={scene.photo.url}
          alt={scene.photo.alt || "Немає фото"}
          className="aspect-video w-28 shrink-0 rounded-md"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-sm font-medium">{scene.title || "Без назви"}</p>
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatSecondsLabel(scene.durationSec)}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {scene.narration || "Порожня сцена"}
          </p>
          <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <ZoomIn className="size-3" />
              {motion?.label ?? scene.motion.type}
            </span>
            {statusDot(scene.photo.status === "ready", "Фото")}
            {statusDot(scene.voiceStatus === "ready", "Голос")}
            {!scene.photo.url && <span>Немає фото</span>}
          </div>
        </div>
      </button>
      <div className="mt-2 flex items-center justify-end gap-1 border-t border-stone-100 pt-2">
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={onLock}
          aria-label={scene.locked ? "Розблокувати сцену" : "Заблокувати сцену"}
        >
          {scene.locked ? <Lock className="size-3.5" /> : <LockOpen className="size-3.5" />}
        </Button>
        <Button variant="ghost" size="icon-xs" onClick={onAddBelow} aria-label="Додати сцену нижче">
          <Plus className="size-3.5" />
        </Button>
        <Button variant="ghost" size="icon-xs" onClick={onSplit} aria-label="Розділити сцену">
          <Scissors className="size-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={onMerge}
          disabled={!canMerge}
          aria-label="Об’єднати з наступною"
        >
          <Merge className="size-3.5" />
        </Button>
        <Button variant="ghost" size="icon-xs" onClick={onDelete} aria-label="Видалити сцену">
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
