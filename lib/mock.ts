import { STOCK_PHOTOS, VOICES } from "@/lib/constants";
import { slugifyFilename, sumSceneDuration } from "@/lib/format";
import type {
  CameraMotion,
  ExportSettings,
  MusicSettings,
  Project,
  Scene,
  ScenePhoto,
  StockPhoto,
  VoiceoverSettings,
} from "@/lib/types";

export function createId(): string {
  return crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => resolve(), ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

export function defaultPhoto(prompt = ""): ScenePhoto {
  return {
    kind: "none",
    url: null,
    alt: "",
    credit: null,
    prompt,
    status: "empty",
  };
}

export function defaultMotion(): CameraMotion {
  return {
    type: "ken-burns",
    intensity: 4,
    easing: "ease-in-out",
  };
}

export function defaultVoiceover(): VoiceoverSettings {
  return {
    voiceId: VOICES[0].id,
    speed: 1,
    status: "idle",
    durationSec: null,
    generatedAt: null,
  };
}

export function defaultMusic(): MusicSettings {
  return {
    trackId: "calm-piano",
    volume: 18,
    fadeInSec: 2,
    fadeOutSec: 3,
  };
}

export function defaultExport(): ExportSettings {
  return {
    resolution: "1080p",
    aspectRatio: "16:9",
    status: "idle",
    progress: 0,
    fileName: null,
    fileSizeLabel: null,
    completedAt: null,
  };
}

export function photoFromStock(photo: StockPhoto, prompt = ""): ScenePhoto {
  return {
    kind: "stock",
    url: photo.url,
    alt: photo.alt,
    credit: photo.credit,
    prompt: prompt || `cinematic still of ${photo.alt}, wildlife photography, natural light, 35mm`,
    status: "ready",
  };
}

export function createEmptyScene(partial: Partial<Scene> = {}): Scene {
  return {
    id: createId(),
    order: 0,
    title: "Нова сцена",
    narration: "",
    durationSec: 12,
    photo: defaultPhoto(),
    motion: defaultMotion(),
    voiceStatus: "idle",
    locked: false,
    ...partial,
  };
}

export function createEmptyProject(title: string, storyText = ""): Project {
  const timestamp = nowIso();
  return {
    id: createId(),
    title: title.trim() || "Без назви",
    status: "draft",
    storyText,
    targetDurationSec: 900,
    voiceover: defaultVoiceover(),
    music: defaultMusic(),
    export: defaultExport(),
    scenes: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function stockById(id: string): StockPhoto {
  const found = STOCK_PHOTOS.find((photo) => photo.id === id);
  if (!found) return STOCK_PHOTOS[0];
  return found;
}

export function matchStockPhoto(prompt: string): StockPhoto {
  const haystack = prompt.toLowerCase();
  const tokens = haystack.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  let best = STOCK_PHOTOS[0];
  let bestScore = -1;
  for (const photo of STOCK_PHOTOS) {
    const score = photo.tags.reduce((sum, tag) => {
      if (tokens.includes(tag) || haystack.includes(tag)) return sum + 2;
      if (photo.alt.toLowerCase().split(/\s+/).some((word) => tokens.includes(word))) {
        return sum + 1;
      }
      return sum;
    }, 0);
    if (score > bestScore) {
      best = photo;
      bestScore = score;
    }
  }
  if (bestScore <= 0) {
    return STOCK_PHOTOS[prompt.length % STOCK_PHOTOS.length];
  }
  return best;
}

export function estimateFileSizeLabel(
  durationSec: number,
  resolution: "1080p" | "720p",
): string {
  const minutes = Math.max(1, durationSec / 60);
  const mbPerMin = resolution === "1080p" ? 16 : 8;
  return `${Math.round(minutes * mbPerMin)} MB`;
}

export function buildEditDecisionList(project: Project): string {
  const total = sumSceneDuration(project.scenes);
  const voice = VOICES.find((item) => item.id === project.voiceover.voiceId);
  const lines = [
    "Animal Stories Studio · монтажний лист (MVP)",
    "Це текстовий замінник mp4. Реальний рендер підключимо пізніше.",
    "",
    `Проєкт: ${project.title}`,
    `Статус: ${project.status}`,
    `Тривалість: ${total} с`,
    `Роздільність: ${project.export.resolution} ${project.export.aspectRatio}`,
    `Голос: ${voice?.label ?? project.voiceover.voiceId} · швидкість ${project.voiceover.speed}`,
    `Музика: ${project.music.trackId} · гучність ${project.music.volume}%`,
    `Файл: ${project.export.fileName ?? `${slugifyFilename(project.title)}.mp4`}`,
    "",
    "Сцени:",
  ];
  for (const scene of [...project.scenes].sort((a, b) => a.order - b.order)) {
    lines.push(
      `${String(scene.order + 1).padStart(2, "0")}. ${scene.title} | ${scene.durationSec}с | ${scene.motion.type} x${scene.motion.intensity} | ${scene.photo.kind} | ${scene.photo.alt || "без фото"}`,
    );
    if (scene.narration) {
      lines.push(`    ${scene.narration.replace(/\n/g, " ")}`);
    }
  }
  return `${lines.join("\n")}\n`;
}

export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

const FOX_STORY = `У глибині зимового лісу, де ялини тримають сніг на лапах, як дорогоцінний вантаж, жила руда лисиця. Вона знала кожну стежку: і ту, що веде до замерзлої річки, і ту, що ховається між кущами шипшини.

Щоранку лисиця виходила на полювання ще до того, як сонце торкалося верхівок. Сніг скрипів інакше, ніж восени шелестіло листя, і цей звук був для неї картою світу.

Одного дня вітер приніс запах, якого вона не чула всю зиму: теплий, живий, майже весняний. Лисиця зупинилась, підвела морду й довго дивилась у білу далечінь.

У низині, біля поваленої берези, вона побачила вовка. Він не був голодним ворогом — лише стомленим мандрівником, який шукав тихе місце перечекати завірюху.

Вони дивились одне на одного крізь сніжну запону. Ліс навколо затих, навіть сова на сухій гілці не кліпнула жовтою повікою.

Лисиця зробила крок убік, звільняючи стежку до річки. Вовк повільно пройшов повз, не опускаючи очей, і зник між стовбурами, ніби його ніколи не було.

Увечері сніг став синім. Лисиця повернулась до своєї нори під корінням старої сосни, згорнулась клубком і слухала, як ліс дихає.

А наступного ранку вітер уже не ніс чужого запаху. Зима знову стала її. Але лисиця відтепер знала: навіть у найглухішому лісі ніхто не йде абсолютно самотньо.`;

function scene(
  order: number,
  title: string,
  narration: string,
  durationSec: number,
  photoId: string | null,
  motion: CameraMotion["type"],
  voiceStatus: Scene["voiceStatus"],
  locked = false,
): Scene {
  const photo = photoId
    ? photoFromStock(stockById(photoId), `cinematic still of ${title}, wildlife photography, natural light, 35mm`)
    : defaultPhoto(`cinematic still of ${title}, wildlife photography, natural light, 35mm`);
  return {
    id: `seed-fox-scene-${order + 1}`,
    order,
    title,
    narration,
    durationSec,
    photo,
    motion: { type: motion, intensity: 4, easing: "ease-in-out" },
    voiceStatus,
    locked,
  };
}

export function createSeedProjects(): Project[] {
  const foxScenes: Scene[] = [
    scene(0, "Зимовий ліс", "У глибині зимового лісу, де ялини тримають сніг на лапах, як дорогоцінний вантаж, жила руда лисиця. Вона знала кожну стежку: і ту, що веде до замерзлої річки, і ту, що ховається між кущами шипшини.", 28, "winter-forest", "ken-burns", "ready"),
    scene(1, "Руда лисиця", "Щоранку лисиця виходила на полювання ще до того, як сонце торкалося верхівок. Сніг скрипів інакше, ніж восени шелестіло листя, і цей звук був для неї картою світу.", 24, "fox-snow", "zoom-in", "ready"),
    scene(2, "Запах вітру", "Одного дня вітер приніс запах, якого вона не чула всю зиму: теплий, живий, майже весняний. Лисиця зупинилась, підвела морду й довго дивилась у білу далечінь.", 22, "fox-close", "pan-right", "ready"),
    scene(3, "Вовк у низині", "У низині, біля поваленої берези, вона побачила вовка. Він не був голодним ворогом — лише стомленим мандрівником, який шукав тихе місце перечекати завірюху.", 26, "wolf-snow", "zoom-out", "idle"),
    scene(4, "Погляд крізь сніг", "Вони дивились одне на одного крізь сніжну запону. Ліс навколо затих, навіть сова на сухій гілці не кліпнула жовтою повікою.", 20, "owl-branch", "ken-burns", "idle"),
    scene(5, "Стежка до річки", "Лисиця зробила крок убік, звільняючи стежку до річки. Вовк повільно пройшов повз, не опускаючи очей, і зник між стовбурами, ніби його ніколи не було.", 24, null, "pan-left", "idle"),
    scene(6, "Синій вечір", "Увечері сніг став синім. Лисиця повернулась до своєї нори під корінням старої сосни, згорнулась клубком і слухала, як ліс дихає.", 22, "night-forest", "pan-up", "idle"),
    scene(7, "Ранок зими", "А наступного ранку вітер уже не ніс чужого запаху. Зима знову стала її. Але лисиця відтепер знала: навіть у найглухішому лісі ніхто не йде абсолютно самотньо.", 24, "snow-trees", "ken-burns", "idle", true),
  ];

  const fox: Project = {
    id: "seed-fox-winter",
    title: "Лисиця і зимовий ліс",
    status: "draft",
    storyText: FOX_STORY,
    targetDurationSec: 900,
    voiceover: {
      ...defaultVoiceover(),
      status: "idle",
    },
    music: defaultMusic(),
    export: defaultExport(),
    scenes: foxScenes,
    createdAt: "2026-08-10T08:00:00.000Z",
    updatedAt: "2026-08-18T10:00:00.000Z",
  };

  const empty: Project = {
    id: "seed-empty-draft",
    title: "Порожній чернетка",
    status: "draft",
    storyText: "",
    targetDurationSec: 900,
    voiceover: defaultVoiceover(),
    music: defaultMusic(),
    export: defaultExport(),
    scenes: [],
    createdAt: "2026-08-16T12:00:00.000Z",
    updatedAt: "2026-08-16T12:00:00.000Z",
  };

  return [fox, empty];
}
