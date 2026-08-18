"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clapperboard, Mic2, SplitSquareVertical } from "lucide-react";
import { toast } from "sonner";
import { ExportModal } from "@/components/editor/ExportModal";
import { InspectorPanel } from "@/components/editor/InspectorPanel";
import { PreviewStage } from "@/components/editor/PreviewStage";
import { SceneList } from "@/components/editor/SceneList";
import { StoryPanel } from "@/components/editor/StoryPanel";
import { VoiceoverBar } from "@/components/editor/VoiceoverBar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Hint } from "@/components/shared/Hint";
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
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { TopBar } from "@/components/layout/TopBar";
import {
  durationHealth,
  formatDuration,
  getExportGate,
  sumSceneDuration,
} from "@/lib/format";
import { sleep } from "@/lib/mock";
import { useStudioStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function EditorPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const hydrated = useStudioStore((state) => state.hydrated);
  const project = useStudioStore((state) =>
    state.projects.find((item) => item.id === projectId),
  );
  const renameProject = useStudioStore((state) => state.renameProject);
  const splitScenes = useStudioStore((state) => state.splitScenes);
  const moveScene = useStudioStore((state) => state.moveScene);
  const setVoiceGenerating = useStudioStore((state) => state.setVoiceGenerating);
  const completeVoiceover = useStudioStore((state) => state.completeVoiceover);
  const failVoiceover = useStudioStore((state) => state.failVoiceover);
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState("scene");
  const [playing, setPlaying] = useState(true);
  const [exportOpen, setExportOpen] = useState(false);
  const [softExportOpen, setSoftExportOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !project) {
      router.replace("/");
    }
  }, [hydrated, project, router]);

  const effectiveSceneId =
    project && selectedSceneId && project.scenes.some((scene) => scene.id === selectedSceneId)
      ? selectedSceneId
      : (project?.scenes[0]?.id ?? null);

  const selected = useMemo(
    () => project?.scenes.find((scene) => scene.id === effectiveSceneId) ?? null,
    [project, effectiveSceneId],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!project) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      const index = project.scenes.findIndex((scene) => scene.id === effectiveSceneId);
      if (event.key === "ArrowDown") {
        event.preventDefault();
        const next = project.scenes[index + 1] ?? project.scenes[0];
        if (next) setSelectedSceneId(next.id);
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        const next = project.scenes[index - 1] ?? project.scenes[project.scenes.length - 1];
        if (next) setSelectedSceneId(next.id);
      }
      if ((event.metaKey || event.ctrlKey) && event.key === "ArrowDown") {
        event.preventDefault();
        if (effectiveSceneId) moveScene(project.id, effectiveSceneId, 1);
      }
      if ((event.metaKey || event.ctrlKey) && event.key === "ArrowUp") {
        event.preventDefault();
        if (effectiveSceneId) moveScene(project.id, effectiveSceneId, -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [effectiveSceneId, moveScene, project]);

  if (!hydrated || !project) {
    return (
      <>
        <TopBar title="Редактор" />
        <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
          Завантаження…
        </div>
      </>
    );
  }

  const total = sumSceneDuration(project.scenes);
  const health = durationHealth(total);
  const gate = getExportGate(project);

  const onSplit = () => {
    if (!project.storyText.trim()) {
      toast.error("Спочатку встав текст історії");
      return;
    }
    const result = splitScenes(project.id);
    toast.success(`Розбито на ${result.count} сцен`);
    if (result.scaled) {
      toast.message("Тривалість підігнана до цілі ~15 хв. Можна скоригувати вручну.");
    }
  };

  const onGenerateVoice = async () => {
    if (project.scenes.length === 0) {
      toast.error("Спочатку додай сцени");
      return;
    }
    setVoiceGenerating(project.id);
    try {
      await sleep(2500);
      completeVoiceover(project.id);
      toast.success("Озвучку згенеровано");
    } catch {
      failVoiceover(project.id);
      toast.error("Не вдалося згенерувати озвучку");
    }
  };

  const requestExport = () => {
    if (gate.hard) return;
    if (gate.soft) {
      setSoftExportOpen(true);
      return;
    }
    setExportOpen(true);
  };

  const inspector = (
    <InspectorPanel
      projectId={project.id}
      scene={selected}
      tab={inspectorTab}
      onTabChange={setInspectorTab}
    />
  );

  return (
    <>
      <TopBar
        title="Редактор"
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setStoryOpen(true)}>
              Історія
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setInspectorOpen(true)}
            >
              Сцена
            </Button>
          </div>
        }
      />
      <div className="flex items-center gap-3 border-b border-stone-200 bg-card px-4 py-2">
        <Button variant="ghost" size="sm" onClick={() => router.push("/")}>
          <ArrowLeft /> Проєкти
        </Button>
        <Input
          value={project.title}
          onChange={(event) => renameProject(project.id, event.target.value)}
          className="h-8 max-w-xs border-transparent bg-transparent px-2 text-sm font-medium shadow-none hover:border-stone-200"
          aria-label="Назва проєкту"
        />
        <StatusBadge status={project.status} />
        <p className="hidden text-xs text-muted-foreground md:block">
          {project.scenes.length} сцен · {formatDuration(total)} / {formatDuration(project.targetDurationSec)}
        </p>
        {health !== "ok" && (
          <span
            className={cn(
              "hidden rounded-full px-2 py-0.5 text-[11px] sm:inline",
              health === "short" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800",
            )}
          >
            {health === "short" ? "Коротше за 10–20 хв" : "Довше за 10–20 хв"}
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onSplit}>
            <SplitSquareVertical /> Розбити на сцени
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void onGenerateVoice()}
            disabled={project.voiceover.status === "generating"}
          >
            <Mic2 /> Згенерувати голос
          </Button>
          <Hint label={gate.hard ?? "Зібрати відео"} disabled={Boolean(gate.hard)}>
            <Button
              size="sm"
              disabled={Boolean(gate.hard)}
              onClick={requestExport}
            >
              <Clapperboard /> Зібрати відео
            </Button>
          </Hint>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="hidden w-[320px] shrink-0 border-r border-stone-200 lg:block">
          <StoryPanel projectId={project.id} storyText={project.storyText} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <SceneList
            projectId={project.id}
            selectedSceneId={effectiveSceneId}
            onSelect={setSelectedSceneId}
          />
          <div className="border-t border-stone-200">
            <PreviewStage
              scene={selected}
              playing={playing}
              onPlayingChange={setPlaying}
              onPrev={() => {
                const index = project.scenes.findIndex((scene) => scene.id === effectiveSceneId);
                const next = project.scenes[index - 1] ?? project.scenes[project.scenes.length - 1];
                if (next) setSelectedSceneId(next.id);
              }}
              onNext={() => {
                const index = project.scenes.findIndex((scene) => scene.id === effectiveSceneId);
                const next = project.scenes[index + 1] ?? project.scenes[0];
                if (next) setSelectedSceneId(next.id);
              }}
              onPickPhoto={() => {
                setInspectorTab("photo");
                setInspectorOpen(true);
              }}
            />
          </div>
        </div>
        <div className="hidden w-[340px] shrink-0 border-l border-stone-200 lg:block">
          {inspector}
        </div>
      </div>

      <VoiceoverBar project={project} onExport={() => setExportOpen(true)} />
      <ExportModal project={project} open={exportOpen} onOpenChange={setExportOpen} />
      <AlertDialog open={softExportOpen} onOpenChange={setSoftExportOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Тривалість поза 10–20 хв</AlertDialogTitle>
            <AlertDialogDescription>{gate.soft}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setSoftExportOpen(false);
                setExportOpen(true);
              }}
            >
              Зібрати
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet open={storyOpen} onOpenChange={setStoryOpen}>
        <SheetContent side="left" className="w-[90vw] p-0 sm:max-w-sm">
          <SheetHeader className="sr-only">
            <SheetTitle>Історія</SheetTitle>
          </SheetHeader>
          <StoryPanel projectId={project.id} storyText={project.storyText} />
        </SheetContent>
      </Sheet>
      <Sheet open={inspectorOpen} onOpenChange={setInspectorOpen}>
        <SheetContent side="right" className="w-[90vw] p-0 sm:max-w-md">
          <SheetHeader className="sr-only">
            <SheetTitle>Інспектор сцени</SheetTitle>
          </SheetHeader>
          {inspector}
        </SheetContent>
      </Sheet>
    </>
  );
}
