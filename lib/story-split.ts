import {
  clamp,
  countWords,
  DEFAULT_SCENE_DURATION,
  DEFAULT_TARGET_DURATION,
  MAX_SCENE_DURATION,
  MIN_SCENE_DURATION,
} from "@/lib/format";
import { createEmptyScene } from "@/lib/mock";
import type { Scene } from "@/lib/types";

function normalizeStory(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitSentences(text: string): string[] {
  const parts = text
    .split(/(?<=[.!?…])(?:\s+|$)/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [text.trim()].filter(Boolean);
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\n/g, " ").trim())
    .filter(Boolean);
}

function packSentences(sentences: string[], maxLen: number): string[] {
  const chunks: string[] = [];
  let buffer = "";
  for (const sentence of sentences) {
    const next = buffer ? `${buffer} ${sentence}` : sentence;
    if (buffer && next.length > maxLen) {
      chunks.push(buffer);
      buffer = sentence;
    } else {
      buffer = next;
    }
  }
  if (buffer) chunks.push(buffer);
  return chunks;
}

function mergeTiny(chunks: string[], minLen = 80): string[] {
  const merged: string[] = [];
  for (const chunk of chunks) {
    if (merged.length > 0 && chunk.length < minLen) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${chunk}`;
    } else {
      merged.push(chunk);
    }
  }
  return merged;
}

function chunksFromText(text: string, maxLen: number): string[] {
  const paragraphs = splitParagraphs(text);
  const chunks: string[] = [];
  for (const paragraph of paragraphs) {
    if (paragraph.length <= maxLen) {
      chunks.push(paragraph);
    } else {
      chunks.push(...packSentences(splitSentences(paragraph), maxLen));
    }
  }
  return mergeTiny(chunks);
}

function capChunkCount(chunks: string[], max = 18): string[] {
  const result = [...chunks];
  while (result.length > max) {
    let bestIndex = 0;
    let bestLen = Infinity;
    for (let i = 0; i < result.length - 1; i += 1) {
      const len = result[i].length + result[i + 1].length;
      if (len < bestLen) {
        bestLen = len;
        bestIndex = i;
      }
    }
    result.splice(bestIndex, 2, `${result[bestIndex]} ${result[bestIndex + 1]}`);
  }
  return result;
}

export function splitIntoNarrations(storyText: string): string[] {
  const text = normalizeStory(storyText);
  if (!text) return [];

  let chunks = chunksFromText(text, 450);
  if (chunks.length < 6) {
    chunks = chunksFromText(text, 280);
  }
  if (chunks.length < 6 && text.length > 240) {
    chunks = mergeTiny(splitSentences(text), 40);
  }
  return capChunkCount(chunks, 18);
}

export function titleFromNarration(narration: string): string {
  const words = narration.split(/\s+/).filter(Boolean).slice(0, 6);
  return words.join(" ").replace(/[.,!?…:;]+$/g, "");
}

export function durationFromNarration(narration: string): number {
  const words = countWords(narration);
  if (words === 0) return DEFAULT_SCENE_DURATION;
  return clamp(Math.round(words / 2.5), 8, 28);
}

export function reindexScenes(scenes: Scene[]): Scene[] {
  return scenes.map((scene, index) => ({ ...scene, order: index }));
}

export function scaleDurationsToTarget(
  scenes: Scene[],
  targetDurationSec = DEFAULT_TARGET_DURATION,
): { scenes: Scene[]; scaled: boolean } {
  const total = scenes.reduce((sum, scene) => sum + scene.durationSec, 0);
  if (scenes.length === 0 || total === 0) {
    return { scenes, scaled: false };
  }
  const ratio = targetDurationSec / total;
  if (Math.abs(ratio - 1) < 0.2) {
    return { scenes, scaled: false };
  }
  return {
    scaled: true,
    scenes: scenes.map((scene) => ({
      ...scene,
      durationSec: clamp(
        Math.round(scene.durationSec * ratio),
        MIN_SCENE_DURATION,
        MAX_SCENE_DURATION,
      ),
    })),
  };
}

export function autoSplitStory(
  storyText: string,
  existing: Scene[],
  targetDurationSec = DEFAULT_TARGET_DURATION,
): { scenes: Scene[]; scaled: boolean } {
  const narrations = splitIntoNarrations(storyText);
  const generated = narrations.map((narration) =>
    createEmptyScene({
      title: titleFromNarration(narration),
      narration,
      durationSec: durationFromNarration(narration),
    }),
  );

  const result: Scene[] = [];
  let generatedIndex = 0;
  for (const scene of existing) {
    if (scene.locked) {
      result.push(scene);
    } else if (generatedIndex < generated.length) {
      result.push(generated[generatedIndex]);
      generatedIndex += 1;
    }
  }
  while (generatedIndex < generated.length) {
    result.push(generated[generatedIndex]);
    generatedIndex += 1;
  }

  const indexed = reindexScenes(result);
  const scaled = scaleDurationsToTarget(indexed, targetDurationSec);
  return { scenes: scaled.scenes, scaled: scaled.scaled };
}

export function splitSceneNarration(narration: string): [string, string] {
  const trimmed = narration.trim();
  const sentences = splitSentences(trimmed);
  if (sentences.length >= 2) {
    return [sentences[0], sentences.slice(1).join(" ")];
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 2) {
    return [trimmed, ""];
  }
  const mid = Math.max(1, Math.floor(words.length / 2));
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

export function scenesToStoryText(scenes: Scene[]): string {
  return scenes
    .map((scene) => scene.narration.trim())
    .filter(Boolean)
    .join("\n\n");
}
