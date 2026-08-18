"use client";

import { useMemo, useRef, useState } from "react";
import { ImagePlus, Loader2, Search, Sparkles, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { SafeImage } from "@/components/shared/SafeImage";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MOTION_OPTIONS, STOCK_PHOTOS, STOCK_TAGS } from "@/lib/constants";
import { MAX_SCENE_DURATION, MIN_SCENE_DURATION } from "@/lib/format";
import { defaultPhoto, matchStockPhoto, sleep } from "@/lib/mock";
import { useStudioStore } from "@/lib/store";
import type { MotionEasing, Scene } from "@/lib/types";
import { cn, firstSliderValue } from "@/lib/utils";

function defaultPrompt(title: string) {
  return `cinematic still of ${title || "wildlife animal"}, wildlife photography, natural light, 35mm`;
}

export function InspectorPanel({
  projectId,
  scene,
  tab,
  onTabChange,
}: {
  projectId: string;
  scene: Scene | null;
  tab: string;
  onTabChange: (tab: string) => void;
}) {
  const updateScene = useStudioStore((state) => state.updateScene);
  const updateScenePhoto = useStudioStore((state) => state.updateScenePhoto);
  const assignStockPhoto = useStudioStore((state) => state.assignStockPhoto);
  const updateMotion = useStudioStore((state) => state.updateMotion);
  const [stockOpen, setStockOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const photos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STOCK_PHOTOS.filter((photo) => {
      const matchesTag = !tag || photo.tags.includes(tag);
      const matchesQuery =
        !q ||
        photo.alt.toLowerCase().includes(q) ||
        photo.tags.some((item) => item.includes(q));
      return matchesTag && matchesQuery;
    });
  }, [query, tag]);

  if (!scene) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">
        Обери сцену
      </div>
    );
  }

  const generate = async () => {
    const prompt = scene.photo.prompt || defaultPrompt(scene.title);
    updateScenePhoto(projectId, scene.id, {
      ...scene.photo,
      prompt,
      status: "loading",
    });
    try {
      await sleep(1200 + Math.random() * 800);
      const match = matchStockPhoto(`${prompt} ${scene.title} ${scene.narration}`);
      updateScenePhoto(projectId, scene.id, {
        kind: "generated",
        url: match.url,
        alt: match.alt,
        credit: match.credit,
        prompt,
        status: "ready",
      });
      toast.success("Фото згенеровано");
    } catch {
      updateScenePhoto(projectId, scene.id, { ...scene.photo, status: "error" });
      toast.error("Не вдалося згенерувати фото");
    }
  };

  const onUpload = async (file: File) => {
    try {
      const url = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("read failed"));
        reader.readAsDataURL(file);
      });
      updateScenePhoto(projectId, scene.id, {
        kind: "upload",
        url,
        alt: file.name,
        credit: "Завантажено",
        prompt: scene.photo.prompt || defaultPrompt(scene.title),
        status: "ready",
      });
      toast.success("Фото призначено");
    } catch {
      toast.error("Не вдалося завантажити файл");
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <Tabs value={tab} onValueChange={onTabChange} className="flex min-h-0 flex-1 flex-col gap-0">
        <div className="border-b border-stone-200 px-3 py-2">
          <TabsList className="w-full">
            <TabsTrigger value="scene">Сцена</TabsTrigger>
            <TabsTrigger value="photo">Фото</TabsTrigger>
            <TabsTrigger value="camera">Камера</TabsTrigger>
          </TabsList>
        </div>
        <ScrollArea className="min-h-0 flex-1">
          <TabsContent value="scene" className="space-y-4 p-4">
            <label className="grid gap-1.5 text-sm">
              <span>Назва</span>
              <Input
                value={scene.title}
                onChange={(event) =>
                  updateScene(projectId, scene.id, { title: event.target.value })
                }
              />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span>Оповідь сцени</span>
              <Textarea
                value={scene.narration}
                onChange={(event) =>
                  updateScene(projectId, scene.id, { narration: event.target.value })
                }
                className="min-h-36"
              />
            </label>
            <div className="grid gap-2">
              <div className="flex items-center justify-between text-sm">
                <span>Тривалість</span>
                <span className="font-mono text-xs text-muted-foreground">{scene.durationSec}с</span>
              </div>
              <Slider
                min={MIN_SCENE_DURATION}
                max={MAX_SCENE_DURATION}
                value={[scene.durationSec]}
                onValueChange={(value) =>
                  updateScene(projectId, scene.id, { durationSec: firstSliderValue(value) })
                }
              />
              <Input
                type="number"
                min={MIN_SCENE_DURATION}
                max={MAX_SCENE_DURATION}
                value={scene.durationSec}
                onChange={(event) =>
                  updateScene(projectId, scene.id, {
                    durationSec: Number(event.target.value),
                  })
                }
              />
            </div>
            <label className="flex items-center justify-between gap-3 rounded-lg border border-stone-200 px-3 py-2 text-sm">
              <span>Заблокувати сцену</span>
              <Switch
                checked={scene.locked}
                onCheckedChange={(checked) =>
                  updateScene(projectId, scene.id, { locked: checked })
                }
              />
            </label>
          </TabsContent>

          <TabsContent value="photo" className="space-y-4 p-4">
            <SafeImage
              src={scene.photo.status === "loading" ? null : scene.photo.url}
              alt={scene.photo.alt}
              className="aspect-video w-full rounded-xl"
            />
            {scene.photo.status === "loading" && (
              <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" /> Генеруємо кадр…
              </p>
            )}
            <div className="grid grid-cols-1 gap-2">
              <Button variant="secondary" onClick={() => setStockOpen(true)}>
                <ImagePlus /> Обрати зі стоку
              </Button>
              <Button variant="outline" onClick={() => fileRef.current?.click()}>
                <Upload /> Завантажити
              </Button>
              <Button onClick={generate} disabled={scene.photo.status === "loading"}>
                <Sparkles /> Згенерувати
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void onUpload(file);
                  event.target.value = "";
                }}
              />
            </div>
            <label className="grid gap-1.5 text-sm">
              <span>Промпт</span>
              <Textarea
                value={scene.photo.prompt || defaultPrompt(scene.title)}
                onChange={(event) =>
                  updateScenePhoto(projectId, scene.id, {
                    ...scene.photo,
                    prompt: event.target.value,
                  })
                }
                className="min-h-24"
              />
            </label>
            <Button
              variant="ghost"
              onClick={() => {
                updateScenePhoto(projectId, scene.id, defaultPhoto());
                toast.success("Фото прибрано");
              }}
            >
              <Trash2 /> Прибрати фото
            </Button>
          </TabsContent>

          <TabsContent value="camera" className="space-y-4 p-4">
            <div className="grid grid-cols-2 gap-2">
              {MOTION_OPTIONS.map((option) => (
                <button
                  key={option.type}
                  type="button"
                  onClick={() => updateMotion(projectId, scene.id, { type: option.type })}
                  className={cn(
                    "rounded-xl border px-3 py-3 text-left transition-colors",
                    scene.motion.type === option.type
                      ? "border-primary bg-accent"
                      : "border-stone-200 hover:bg-muted/70",
                  )}
                >
                  <p className="text-sm font-medium">{option.label}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{option.hint}</p>
                </button>
              ))}
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between text-sm">
                <span>Інтенсивність</span>
                <span className="font-mono text-xs">{scene.motion.intensity}</span>
              </div>
              <Slider
                min={1}
                max={10}
                value={[scene.motion.intensity]}
                onValueChange={(value) =>
                  updateMotion(projectId, scene.id, { intensity: firstSliderValue(value) })
                }
              />
              <p className="text-xs text-muted-foreground">
                Повільний рух. Для 10–20 хв відео краще 3–5.
              </p>
            </div>
            <div className="grid gap-2">
              <span className="text-sm">Плавність</span>
              <div className="inline-flex rounded-lg bg-muted p-1">
                {(["ease-in-out", "linear"] as MotionEasing[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => updateMotion(projectId, scene.id, { easing: item })}
                    className={cn(
                      "flex-1 rounded-md px-2 py-1 text-sm",
                      scene.motion.easing === item
                        ? "bg-background shadow-sm"
                        : "text-muted-foreground",
                    )}
                  >
                    {item === "ease-in-out" ? "ease-in-out" : "linear"}
                  </button>
                ))}
              </div>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>

      <Dialog open={stockOpen} onOpenChange={setStockOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Сток тварин</DialogTitle>
            <DialogDescription>Обери кадр для сцени «{scene.title}».</DialogDescription>
          </DialogHeader>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Пошук: fox, owl, snow…"
              className="pl-8"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setTag(null)}
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-xs",
                !tag ? "border-primary bg-accent" : "border-stone-200",
              )}
            >
              Усі
            </button>
            {STOCK_TAGS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTag(item === tag ? null : item)}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-xs",
                  tag === item ? "border-primary bg-accent" : "border-stone-200",
                )}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="grid max-h-[50vh] grid-cols-2 gap-2 overflow-auto sm:grid-cols-4">
            {photos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                className="overflow-hidden rounded-lg border border-stone-200 text-left hover:border-primary"
                onClick={() => {
                  assignStockPhoto(projectId, scene.id, photo);
                  setStockOpen(false);
                  toast.success("Фото призначено");
                }}
              >
                <SafeImage src={photo.url} alt={photo.alt} className="aspect-video w-full" />
                <p className="truncate px-2 py-1.5 text-[11px] text-muted-foreground">{photo.alt}</p>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
