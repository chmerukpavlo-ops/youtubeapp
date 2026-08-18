"use client";

import { create } from "zustand";
import { SIDEBAR_KEY } from "@/lib/constants";
import {
  clamp,
  DEFAULT_TARGET_DURATION,
  MAX_SCENE_DURATION,
  MAX_TARGET_DURATION,
  MIN_SCENE_DURATION,
  MIN_TARGET_DURATION,
  slugifyFilename,
  sumSceneDuration,
} from "@/lib/format";
import {
  createEmptyProject,
  createEmptyScene,
  createId,
  defaultExport,
  estimateFileSizeLabel,
  nowIso,
  photoFromStock,
} from "@/lib/mock";
import { saveProjects, loadProjects } from "@/lib/storage";
import {
  autoSplitStory,
  durationFromNarration,
  reindexScenes,
  scenesToStoryText,
  splitSceneNarration,
  titleFromNarration,
} from "@/lib/story-split";
import type {
  CameraMotion,
  MusicSettings,
  Project,
  ProjectStatus,
  Scene,
  ScenePhoto,
  StockPhoto,
  VoiceoverSettings,
} from "@/lib/types";

const SAVE_DEBOUNCE_MS = 400;

let saveTimer: number | undefined;

function computeStatus(project: Project): ProjectStatus {
  if (project.export.status === "ready") return "exported";
  const hasScenes = project.scenes.length > 0;
  const photosReady = project.scenes.every((scene) => scene.photo.status === "ready");
  if (hasScenes && photosReady && project.voiceover.status === "ready") return "ready";
  return "draft";
}

function withMeta(project: Project): Project {
  return {
    ...project,
    status: computeStatus(project),
    updatedAt: nowIso(),
  };
}

function resetExport(project: Project): ExportKeep {
  return {
    ...defaultExport(),
    resolution: project.export.resolution,
  };
}

type ExportKeep = Project["export"];

function resetVoice(voiceover: VoiceoverSettings): VoiceoverSettings {
  return {
    ...voiceover,
    status: voiceover.status === "generating" ? "generating" : "idle",
    durationSec: null,
    generatedAt: null,
  };
}

interface StudioState {
  projects: Project[];
  hydrated: boolean;
  lastSavedAt: number | null;
  sidebarCollapsed: boolean;
  newProjectOpen: boolean;
  hydrate: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setNewProjectOpen: (open: boolean) => void;
  getProject: (id: string) => Project | undefined;
  createProject: (title: string, storyText?: string) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  renameProject: (id: string, title: string) => void;
  duplicateProject: (id: string) => Project | undefined;
  deleteProject: (id: string) => void;
  setStoryText: (id: string, storyText: string) => void;
  splitScenes: (id: string) => { scaled: boolean; count: number };
  clearUnlockedScenes: (id: string) => void;
  addScene: (id: string, afterOrder?: number) => string | undefined;
  deleteScene: (id: string, sceneId: string) => void;
  splitScene: (id: string, sceneId: string) => void;
  mergeSceneWithNext: (id: string, sceneId: string) => void;
  reorderScenes: (id: string, activeId: string, overId: string) => void;
  moveScene: (id: string, sceneId: string, direction: -1 | 1) => void;
  updateScene: (id: string, sceneId: string, patch: Partial<Scene>) => void;
  updateScenePhoto: (id: string, sceneId: string, photo: ScenePhoto) => void;
  assignStockPhoto: (id: string, sceneId: string, photo: StockPhoto) => void;
  updateMotion: (id: string, sceneId: string, motion: Partial<CameraMotion>) => void;
  updateVoiceover: (id: string, patch: Partial<VoiceoverSettings>) => void;
  updateMusic: (id: string, patch: Partial<MusicSettings>) => void;
  setVoiceGenerating: (id: string) => void;
  completeVoiceover: (id: string) => void;
  failVoiceover: (id: string) => void;
  setExportState: (
    id: string,
    patch: Partial<Project["export"]>,
    markReady?: boolean,
  ) => void;
}

function patchById(
  projects: Project[],
  id: string,
  updater: (project: Project) => Project,
): Project[] {
  return projects.map((project) => {
    if (project.id !== id) return project;
    return withMeta(updater(project));
  });
}

export const useStudioStore = create<StudioState>((set, get) => {
  const persist = (projects: Project[]) => {
    if (saveTimer) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      try {
        saveProjects(projects);
        set({ lastSavedAt: Date.now() });
      } catch {
        set({ lastSavedAt: Date.now() });
      }
    }, SAVE_DEBOUNCE_MS);
  };

  const commit = (projects: Project[]) => {
    set({ projects });
    persist(projects);
  };

  return {
    projects: [],
    hydrated: false,
    lastSavedAt: null,
    sidebarCollapsed: false,
    newProjectOpen: false,
    hydrate: () => {
      if (get().hydrated) return;
      const projects = loadProjects();
      let collapsed = false;
      try {
        collapsed = window.localStorage.getItem(SIDEBAR_KEY) === "1";
      } catch {
        collapsed = false;
      }
      set({
        projects,
        hydrated: true,
        lastSavedAt: Date.now(),
        sidebarCollapsed: collapsed,
      });
    },
    setSidebarCollapsed: (collapsed) => {
      set({ sidebarCollapsed: collapsed });
      window.localStorage.setItem(SIDEBAR_KEY, collapsed ? "1" : "0");
    },
    setNewProjectOpen: (open) => set({ newProjectOpen: open }),
    getProject: (id) => get().projects.find((project) => project.id === id),
    createProject: (title, storyText = "") => {
      const project = createEmptyProject(title, storyText);
      const projects = [project, ...get().projects];
      commit(projects);
      return project;
    },
    updateProject: (id, patch) => {
      commit(
        patchById(get().projects, id, (project) => ({
          ...project,
          ...patch,
        })),
      );
    },
    renameProject: (id, title) => {
      commit(
        patchById(get().projects, id, (project) => ({
          ...project,
          title: title.trim() || project.title,
        })),
      );
    },
    duplicateProject: (id) => {
      const source = get().getProject(id);
      if (!source) return undefined;
      const timestamp = nowIso();
      const copy: Project = {
        ...structuredClone(source),
        id: createId(),
        title: `${source.title} (копія)`,
        status: source.status === "exported" ? "ready" : source.status,
        createdAt: timestamp,
        updatedAt: timestamp,
        scenes: source.scenes.map((scene) => ({
          ...structuredClone(scene),
          id: createId(),
        })),
      };
      const projects = [copy, ...get().projects];
      commit(projects);
      return copy;
    },
    deleteProject: (id) => {
      commit(get().projects.filter((project) => project.id !== id));
    },
    setStoryText: (id, storyText) => {
      commit(
        patchById(get().projects, id, (project) => ({
          ...project,
          storyText,
        })),
      );
    },
    splitScenes: (id) => {
      const project = get().getProject(id);
      if (!project) return { scaled: false, count: 0 };
      const result = autoSplitStory(
        project.storyText,
        project.scenes,
        project.targetDurationSec || DEFAULT_TARGET_DURATION,
      );
      commit(
        patchById(get().projects, id, (current) => ({
          ...current,
          scenes: result.scenes.map((scene) => ({
            ...scene,
            voiceStatus: scene.locked ? scene.voiceStatus : "idle",
          })),
          voiceover: resetVoice(current.voiceover),
          export: resetExport(current),
        })),
      );
      return { scaled: result.scaled, count: result.scenes.length };
    },
    clearUnlockedScenes: (id) => {
      commit(
        patchById(get().projects, id, (project) => {
          const scenes = reindexScenes(project.scenes.filter((scene) => scene.locked));
          return {
            ...project,
            scenes,
            storyText: scenesToStoryText(scenes) || project.storyText,
            voiceover: resetVoice(project.voiceover),
            export: resetExport(project),
          };
        }),
      );
    },
    addScene: (id, afterOrder) => {
      let createdId: string | undefined;
      commit(
        patchById(get().projects, id, (project) => {
          const insertAt =
            afterOrder === undefined
              ? project.scenes.length
              : afterOrder + 1;
          const scene = createEmptyScene({
            title: "Нова сцена",
            narration: "",
            durationSec: 12,
          });
          createdId = scene.id;
          const next = [...project.scenes];
          next.splice(insertAt, 0, scene);
          return {
            ...project,
            scenes: reindexScenes(next),
            voiceover: resetVoice(project.voiceover),
            export: resetExport(project),
          };
        }),
      );
      return createdId;
    },
    deleteScene: (id, sceneId) => {
      commit(
        patchById(get().projects, id, (project) => {
          const scenes = reindexScenes(project.scenes.filter((scene) => scene.id !== sceneId));
          return {
            ...project,
            scenes,
            storyText: scenesToStoryText(scenes),
            voiceover: resetVoice(project.voiceover),
            export: resetExport(project),
          };
        }),
      );
    },
    splitScene: (id, sceneId) => {
      commit(
        patchById(get().projects, id, (project) => {
          const index = project.scenes.findIndex((scene) => scene.id === sceneId);
          if (index < 0) return project;
          const scene = project.scenes[index];
          const [first, second] = splitSceneNarration(scene.narration);
          if (!second) return project;
          const left: Scene = {
            ...scene,
            title: titleFromNarration(first) || scene.title,
            narration: first,
            durationSec: durationFromNarration(first),
            voiceStatus: "idle",
          };
          const right = createEmptyScene({
            title: titleFromNarration(second),
            narration: second,
            durationSec: durationFromNarration(second),
            photo: { ...scene.photo },
            motion: { ...scene.motion },
          });
          const next = [...project.scenes];
          next.splice(index, 1, left, right);
          return {
            ...project,
            scenes: reindexScenes(next),
            storyText: scenesToStoryText(next),
            voiceover: resetVoice(project.voiceover),
            export: resetExport(project),
          };
        }),
      );
    },
    mergeSceneWithNext: (id, sceneId) => {
      commit(
        patchById(get().projects, id, (project) => {
          const index = project.scenes.findIndex((scene) => scene.id === sceneId);
          if (index < 0 || index >= project.scenes.length - 1) return project;
          const current = project.scenes[index];
          const nextScene = project.scenes[index + 1];
          const narration = [current.narration, nextScene.narration]
            .map((text) => text.trim())
            .filter(Boolean)
            .join("\n\n");
          const merged: Scene = {
            ...current,
            title: current.title || nextScene.title,
            narration,
            durationSec: clamp(
              current.durationSec + nextScene.durationSec,
              MIN_SCENE_DURATION,
              MAX_SCENE_DURATION,
            ),
            photo: current.photo.status === "ready" ? current.photo : nextScene.photo,
            locked: current.locked || nextScene.locked,
            voiceStatus: "idle",
          };
          const next = [...project.scenes];
          next.splice(index, 2, merged);
          return {
            ...project,
            scenes: reindexScenes(next),
            storyText: scenesToStoryText(next),
            voiceover: resetVoice(project.voiceover),
            export: resetExport(project),
          };
        }),
      );
    },
    reorderScenes: (id, activeId, overId) => {
      if (activeId === overId) return;
      commit(
        patchById(get().projects, id, (project) => {
          const oldIndex = project.scenes.findIndex((scene) => scene.id === activeId);
          const newIndex = project.scenes.findIndex((scene) => scene.id === overId);
          if (oldIndex < 0 || newIndex < 0) return project;
          const next = [...project.scenes];
          const [moved] = next.splice(oldIndex, 1);
          next.splice(newIndex, 0, moved);
          return {
            ...project,
            scenes: reindexScenes(next),
            storyText: scenesToStoryText(next),
            export: resetExport(project),
          };
        }),
      );
    },
    moveScene: (id, sceneId, direction) => {
      const project = get().getProject(id);
      if (!project) return;
      const index = project.scenes.findIndex((scene) => scene.id === sceneId);
      const target = project.scenes[index + direction];
      if (!target) return;
      get().reorderScenes(id, sceneId, target.id);
    },
    updateScene: (id, sceneId, patch) => {
      commit(
        patchById(get().projects, id, (project) => {
          const scenes = project.scenes.map((scene) => {
            if (scene.id !== sceneId) return scene;
            const next = { ...scene, ...patch };
            if (patch.durationSec !== undefined) {
              next.durationSec = clamp(
                patch.durationSec,
                MIN_SCENE_DURATION,
                MAX_SCENE_DURATION,
              );
            }
            if (patch.narration !== undefined) {
              next.voiceStatus = "idle";
            }
            return next;
          });
          const narrationChanged = patch.narration !== undefined;
          return {
            ...project,
            scenes,
            storyText: narrationChanged ? scenesToStoryText(scenes) : project.storyText,
            voiceover: narrationChanged ? resetVoice(project.voiceover) : project.voiceover,
            export: resetExport(project),
          };
        }),
      );
    },
    updateScenePhoto: (id, sceneId, photo) => {
      commit(
        patchById(get().projects, id, (project) => ({
          ...project,
          scenes: project.scenes.map((scene) =>
            scene.id === sceneId ? { ...scene, photo } : scene,
          ),
          export: resetExport(project),
        })),
      );
    },
    assignStockPhoto: (id, sceneId, photo) => {
      get().updateScenePhoto(id, sceneId, photoFromStock(photo));
    },
    updateMotion: (id, sceneId, motion) => {
      commit(
        patchById(get().projects, id, (project) => ({
          ...project,
          scenes: project.scenes.map((scene) =>
            scene.id === sceneId
              ? { ...scene, motion: { ...scene.motion, ...motion } }
              : scene,
          ),
          export: resetExport(project),
        })),
      );
    },
    updateVoiceover: (id, patch) => {
      commit(
        patchById(get().projects, id, (project) => ({
          ...project,
          voiceover: { ...project.voiceover, ...patch },
          export:
            patch.voiceId || patch.speed
              ? resetExport(project)
              : project.export,
        })),
      );
    },
    updateMusic: (id, patch) => {
      commit(
        patchById(get().projects, id, (project) => ({
          ...project,
          music: { ...project.music, ...patch },
          export: resetExport(project),
        })),
      );
    },
    setVoiceGenerating: (id) => {
      commit(
        patchById(get().projects, id, (project) => ({
          ...project,
          voiceover: { ...project.voiceover, status: "generating" },
          scenes: project.scenes.map((scene) => ({
            ...scene,
            voiceStatus: "generating",
          })),
        })),
      );
    },
    completeVoiceover: (id) => {
      commit(
        patchById(get().projects, id, (project) => ({
          ...project,
          voiceover: {
            ...project.voiceover,
            status: "ready",
            durationSec: sumSceneDuration(project.scenes),
            generatedAt: nowIso(),
          },
          scenes: project.scenes.map((scene) => ({
            ...scene,
            voiceStatus: "ready",
          })),
          export: resetExport(project),
        })),
      );
    },
    failVoiceover: (id) => {
      commit(
        patchById(get().projects, id, (project) => ({
          ...project,
          voiceover: { ...project.voiceover, status: "error" },
          scenes: project.scenes.map((scene) => ({
            ...scene,
            voiceStatus: "error",
          })),
        })),
      );
    },
    setExportState: (id, patch, markReady = false) => {
      commit(
        patchById(get().projects, id, (project) => {
          const total = sumSceneDuration(project.scenes);
          const exportState = {
            ...project.export,
            ...patch,
            fileName:
              patch.fileName ??
              project.export.fileName ??
              `${slugifyFilename(project.title)}.mp4`,
            fileSizeLabel:
              patch.fileSizeLabel ??
              estimateFileSizeLabel(total, patch.resolution ?? project.export.resolution),
          };
          if (markReady) {
            exportState.status = "ready";
            exportState.progress = 100;
            exportState.completedAt = nowIso();
          }
          return {
            ...project,
            export: exportState,
            targetDurationSec: clamp(
              project.targetDurationSec,
              MIN_TARGET_DURATION,
              MAX_TARGET_DURATION,
            ),
          };
        }),
      );
    },
  };
});
