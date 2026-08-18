import type { DurationHealth, Project, Scene } from "@/lib/types";

export const MIN_SCENE_DURATION = 4;
export const MAX_SCENE_DURATION = 40;
export const DEFAULT_SCENE_DURATION = 12;
export const MIN_TARGET_DURATION = 600;
export const MAX_TARGET_DURATION = 1200;
export const DEFAULT_TARGET_DURATION = 900;
export const HARD_MIN_EXPORT_DURATION = 8 * 60;
export const HARD_MAX_EXPORT_DURATION = 22 * 60;
export const SOFT_MIN_EXPORT_DURATION = 10 * 60;
export const SOFT_MAX_EXPORT_DURATION = 20 * 60;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function estimateSpeechSec(text: string): number {
  return Math.round((countWords(text) / 150) * 60);
}

export function formatDuration(totalSec: number): string {
  const safe = Math.max(0, Math.round(totalSec));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function formatSecondsLabel(sec: number): string {
  return `${Math.round(sec)}с`;
}

export function formatSceneNumber(order: number): string {
  return String(order + 1).padStart(2, "0");
}

export function sumSceneDuration(scenes: Scene[]): number {
  return scenes.reduce((sum, scene) => sum + scene.durationSec, 0);
}

export function durationHealth(totalSec: number): DurationHealth {
  if (totalSec < MIN_TARGET_DURATION) return "short";
  if (totalSec > MAX_TARGET_DURATION) return "long";
  return "ok";
}

export function durationBarTone(totalSec: number): "ok" | "close" | "far" {
  if (totalSec >= SOFT_MIN_EXPORT_DURATION && totalSec <= SOFT_MAX_EXPORT_DURATION) {
    return "ok";
  }
  const closeMin = SOFT_MIN_EXPORT_DURATION - 120;
  const closeMax = SOFT_MAX_EXPORT_DURATION + 120;
  if (totalSec >= closeMin && totalSec <= closeMax) return "close";
  return "far";
}

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const then = new Date(iso).getTime();
  const diffSec = Math.max(0, Math.round((now - then) / 1000));
  if (diffSec < 10) return "щойно";
  if (diffSec < 60) return `${diffSec} с тому`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin} хв тому`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `${diffHours} год тому`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays} дн. тому`;
}

export function formatSavedAt(timestamp: number | null, now = Date.now()): string {
  if (!timestamp) return "Ще не збережено";
  const diffSec = Math.max(0, Math.round((now - timestamp) / 1000));
  if (diffSec < 8) return "Збережено щойно";
  if (diffSec < 60) return `Збережено ${diffSec} с тому`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `Збережено ${diffMin} хв тому`;
  return `Збережено ${formatRelativeTime(new Date(timestamp).toISOString(), now)}`;
}

export function slugifyFilename(title: string): string {
  const slug = title
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "video";
}

export function getExportGate(project: Project): {
  hard: string | null;
  soft: string | null;
} {
  if (project.scenes.length === 0) {
    return { hard: "Додай хоча б одну сцену", soft: null };
  }
  if (project.scenes.some((scene) => scene.photo.status !== "ready" || !scene.photo.url)) {
    return { hard: "У кожної сцени має бути фото", soft: null };
  }
  if (project.voiceover.status !== "ready") {
    return { hard: "Спочатку згенеруй озвучку", soft: null };
  }
  const total = sumSceneDuration(project.scenes);
  if (total < HARD_MIN_EXPORT_DURATION) {
    return { hard: "Закоротке відео: потрібно щонайменше 8 хв", soft: null };
  }
  if (total > HARD_MAX_EXPORT_DURATION) {
    return { hard: "Задовге відео: максимум 22 хв", soft: null };
  }
  if (total < SOFT_MIN_EXPORT_DURATION) {
    return { hard: null, soft: "Тривалість менша за 10 хв. Зібрати все одно?" };
  }
  if (total > SOFT_MAX_EXPORT_DURATION) {
    return { hard: null, soft: "Тривалість більша за 20 хв. Зібрати все одно?" };
  }
  return { hard: null, soft: null };
}
