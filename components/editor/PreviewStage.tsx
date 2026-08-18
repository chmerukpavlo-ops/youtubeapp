"use client";

import { ChevronLeft, ChevronRight, Pause, PawPrint, Play } from "lucide-react";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/format";
import type { CameraMotion, Scene } from "@/lib/types";

function motionTransforms(motion: CameraMotion): { from: string; to: string } {
  const zoom = 1 + 0.04 * motion.intensity;
  const pan = 2 + motion.intensity * 0.8;
  switch (motion.type) {
    case "zoom-in":
      return { from: "scale(1)", to: `scale(${zoom})` };
    case "zoom-out":
      return { from: `scale(${zoom})`, to: "scale(1)" };
    case "pan-left":
      return {
        from: "scale(1.12) translateX(0%)",
        to: `scale(1.12) translateX(-${pan}%)`,
      };
    case "pan-right":
      return {
        from: "scale(1.12) translateX(0%)",
        to: `scale(1.12) translateX(${pan}%)`,
      };
    case "pan-up":
      return {
        from: "scale(1.12) translateY(0%)",
        to: `scale(1.12) translateY(-${pan}%)`,
      };
    case "ken-burns":
    default:
      return {
        from: "scale(1) translateX(0%)",
        to: `scale(${zoom}) translateX(${pan * 0.6}%)`,
      };
  }
}

export function PreviewStage({
  scene,
  playing,
  onPlayingChange,
  onPrev,
  onNext,
  onPickPhoto,
}: {
  scene: Scene | null;
  playing: boolean;
  onPlayingChange: (playing: boolean) => void;
  onPrev: () => void;
  onNext: () => void;
  onPickPhoto: () => void;
}) {
  const transforms = useMemo(
    () => (scene ? motionTransforms(scene.motion) : null),
    [scene],
  );
  const duration = Math.min(8, Math.max(3, scene?.durationSec ?? 8));
  const easing = scene?.motion.easing === "linear" ? "linear" : "ease-in-out";

  return (
    <div className="space-y-2 p-3">
      <div className="relative overflow-hidden rounded-2xl bg-stone-950 aspect-video shadow-[0_8px_30px_rgba(28,25,23,0.18)]">
        {scene?.photo.url && transforms ? (
          <div className="absolute inset-0 overflow-hidden">
            {/* Native img keeps Ken Burns CSS transforms and supports data URLs */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={`${scene.id}-${scene.motion.type}-${scene.motion.intensity}-${scene.motion.easing}`}
              src={scene.photo.url}
              alt={scene.photo.alt}
              className="absolute inset-[-8%] size-[116%] max-w-none object-cover"
              style={{
                ["--kb-from" as string]: transforms.from,
                ["--kb-to" as string]: transforms.to,
                animation: `scene-ken-burns ${duration}s ${easing} infinite alternate`,
                animationPlayState: playing ? "running" : "paused",
              }}
            />
          </div>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-stone-900 text-stone-400">
            <PawPrint className="size-10 opacity-60" />
            <p className="text-sm">Немає фото для прев’ю</p>
            <Button size="sm" variant="secondary" onClick={onPickPhoto}>
              Обрати фото
            </Button>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-4 pt-10 pb-3 text-white">
          <div className="flex items-end justify-between gap-3">
            <p className="truncate text-sm font-medium">{scene?.title ?? "Обери сцену"}</p>
            <p className="font-mono text-xs opacity-80">
              {formatDuration(scene?.durationSec ?? 0)}
            </p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between px-1">
        <p className="text-[11px] text-muted-foreground">
          Прев’ю руху камери, не фінальний рендер
        </p>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={onPrev} aria-label="Попередня сцена">
            <ChevronLeft />
          </Button>
          <Button
            variant="secondary"
            size="icon-sm"
            onClick={() => onPlayingChange(!playing)}
            aria-label={playing ? "Пауза прев’ю" : "Відтворити прев’ю"}
          >
            {playing ? <Pause /> : <Play />}
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onNext} aria-label="Наступна сцена">
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
