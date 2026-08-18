"use client";

import { useEffect, useRef, useState } from "react";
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
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Hint } from "@/components/shared/Hint";
import { MUSIC_TRACKS, VOICES } from "@/lib/constants";
import { getExportGate } from "@/lib/format";
import { sleep } from "@/lib/mock";
import { useStudioStore } from "@/lib/store";
import type { Project } from "@/lib/types";
import { cn, firstSliderValue } from "@/lib/utils";

const VOICE_LABELS: Record<string, string> = {
  idle: "Немає",
  generating: "Генерується",
  ready: "Готово",
  error: "Помилка",
};

export function VoiceoverBar({
  project,
  onExport,
}: {
  project: Project;
  onExport: () => void;
}) {
  const updateVoiceover = useStudioStore((state) => state.updateVoiceover);
  const updateMusic = useStudioStore((state) => state.updateMusic);
  const setVoiceGenerating = useStudioStore((state) => state.setVoiceGenerating);
  const completeVoiceover = useStudioStore((state) => state.completeVoiceover);
  const failVoiceover = useStudioStore((state) => state.failVoiceover);
  const setExportState = useStudioStore((state) => state.setExportState);
  const [softOpen, setSoftOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const generateVoice = async () => {
    if (project.scenes.length === 0) {
      toast.error("Спочатку додай сцени");
      return;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setVoiceGenerating(project.id);
    try {
      await sleep(2500, controller.signal);
      completeVoiceover(project.id);
      toast.success("Озвучку згенеровано");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      failVoiceover(project.id);
      toast.error("Не вдалося згенерувати озвучку");
    }
  };

  const gate = getExportGate(project);
  const exportDisabled = Boolean(gate.hard);

  const requestExport = () => {
    if (gate.hard) return;
    if (gate.soft) {
      setSoftOpen(true);
      return;
    }
    onExport();
  };

  return (
    <>
      <div className="grid shrink-0 gap-3 border-t border-stone-200 bg-card px-4 py-3 lg:grid-cols-[1.2fr_1fr_auto] lg:items-center">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              Озвучка
            </p>
            <p className="text-xs text-muted-foreground">
              {VOICE_LABELS[project.voiceover.status]}
            </p>
          </div>
          <Select
            value={project.voiceover.voiceId}
            onValueChange={(value) => {
              if (typeof value === "string") {
                updateVoiceover(project.id, { voiceId: value });
              }
            }}
          >
            <SelectTrigger className="min-w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {VOICES.map((voice) => (
                <SelectItem key={voice.id} value={voice.id}>
                  {voice.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex w-36 items-center gap-2">
            <span className="text-[11px] text-muted-foreground">Темп</span>
            <Slider
              min={0.8}
              max={1.2}
              step={0.05}
              value={[project.voiceover.speed]}
              onValueChange={(value) =>
                updateVoiceover(project.id, { speed: firstSliderValue(value) })
              }
            />
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => void generateVoice()}
            disabled={project.voiceover.status === "generating"}
          >
            Згенерувати озвучку
          </Button>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div>
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              Музика
            </p>
            <p className="text-[11px] text-muted-foreground">Тиха підкладка, не перекриває голос</p>
          </div>
          <Select
            value={project.music.trackId}
            onValueChange={(value) => {
              if (typeof value === "string") {
                updateMusic(project.id, { trackId: value });
              }
            }}
          >
            <SelectTrigger className="min-w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MUSIC_TRACKS.map((track) => (
                <SelectItem key={track.id} value={track.id}>
                  {track.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex w-32 items-center gap-2">
            <span className="text-[11px] text-muted-foreground">Гучн.</span>
            <Slider
              min={0}
              max={100}
              value={[project.music.volume]}
              onValueChange={(value) =>
                updateMusic(project.id, { volume: firstSliderValue(value) })
              }
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-muted p-1">
            {(["1080p", "720p"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setExportState(project.id, { resolution: item })}
                className={cn(
                  "rounded-md px-2 py-1 text-xs",
                  project.export.resolution === item
                    ? "bg-background shadow-sm"
                    : "text-muted-foreground",
                )}
              >
                {item}
              </button>
            ))}
          </div>
          <Hint label={gate.hard ?? "Зібрати відео з фото, голосу й музики"} disabled={exportDisabled}>
            <Button disabled={exportDisabled} onClick={requestExport}>
              Зібрати відео
            </Button>
          </Hint>
        </div>
      </div>

      <AlertDialog open={softOpen} onOpenChange={setSoftOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Тривалість поза 10–20 хв</AlertDialogTitle>
            <AlertDialogDescription>{gate.soft}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setSoftOpen(false);
                onExport();
              }}
            >
              Зібрати
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
