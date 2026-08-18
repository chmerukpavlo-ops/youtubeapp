export type ProjectStatus = "draft" | "ready" | "exported";

export type VoiceStatus = "idle" | "generating" | "ready" | "error";

export type PhotoKind = "none" | "stock" | "upload" | "generated";

export type PhotoStatus = "empty" | "loading" | "ready" | "error";

export type MotionType =
  | "zoom-in"
  | "zoom-out"
  | "pan-left"
  | "pan-right"
  | "pan-up"
  | "ken-burns";

export type MotionEasing = "linear" | "ease-in-out";

export type ExportStatus = "idle" | "queued" | "rendering" | "ready" | "error";

export type DurationHealth = "short" | "ok" | "long";

export interface ScenePhoto {
  kind: PhotoKind;
  url: string | null;
  alt: string;
  credit: string | null;
  prompt: string;
  status: PhotoStatus;
}

export interface CameraMotion {
  type: MotionType;
  intensity: number;
  easing: MotionEasing;
}

export interface Scene {
  id: string;
  order: number;
  title: string;
  narration: string;
  durationSec: number;
  photo: ScenePhoto;
  motion: CameraMotion;
  voiceStatus: VoiceStatus;
  locked: boolean;
}

export interface VoiceoverSettings {
  voiceId: string;
  speed: number;
  status: VoiceStatus;
  durationSec: number | null;
  generatedAt: string | null;
}

export interface MusicSettings {
  trackId: string | "none";
  volume: number;
  fadeInSec: number;
  fadeOutSec: number;
}

export interface ExportSettings {
  resolution: "1080p" | "720p";
  aspectRatio: "16:9";
  status: ExportStatus;
  progress: number;
  fileName: string | null;
  fileSizeLabel: string | null;
  completedAt: string | null;
}

export interface Project {
  id: string;
  title: string;
  status: ProjectStatus;
  storyText: string;
  targetDurationSec: number;
  voiceover: VoiceoverSettings;
  music: MusicSettings;
  export: ExportSettings;
  scenes: Scene[];
  createdAt: string;
  updatedAt: string;
}

export interface StockPhoto {
  id: string;
  url: string;
  alt: string;
  tags: string[];
  credit: string;
}

export interface VoiceOption {
  id: string;
  label: string;
  language: string;
  description: string;
}

export interface MusicOption {
  id: string | "none";
  label: string;
  description: string;
}
