import { useState, useEffect, useCallback } from "react";
import type {
  PromoProject,
  ChatMessage,
  Storyboard,
  VideoTask,
  UploadedImage,
  SeedanceVersion,
} from "~/types/promo";

const STORAGE_KEY = "promo-project";

function createEmptyProject(): PromoProject {
  return {
    id: crypto.randomUUID(),
    messages: [],
    storyboard: null,
    videoTask: null,
    uploadedImages: [],
    seedanceVersion: "1.5",
    createdAt: Date.now(),
  };
}

function migrateProject(raw: Record<string, unknown>): PromoProject {
  // Backward compat: old videoTasks array → videoTask: null
  if ("videoTasks" in raw && !("videoTask" in raw)) {
    const { videoTasks: _, ...rest } = raw;
    raw = { ...rest, videoTask: null };
  }
  // Backward compat: old data missing seedanceVersion
  if (!("seedanceVersion" in raw)) {
    raw = { ...raw, seedanceVersion: "1.5" };
  }
  return raw as unknown as PromoProject;
}

export function usePromoProject() {
  const [project, setProject] = useState<PromoProject>(createEmptyProject);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setProject(migrateProject(JSON.parse(saved)));
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  }, [project]);

  const addMessage = useCallback((msg: ChatMessage) => {
    setProject((p) => ({ ...p, messages: [...p.messages, msg] }));
  }, []);

  const updateLastAssistantMessage = useCallback((content: string) => {
    setProject((p) => {
      const msgs = [...p.messages];
      const lastIdx = msgs.findLastIndex((m) => m.role === "assistant");
      if (lastIdx >= 0) {
        msgs[lastIdx] = { ...msgs[lastIdx], content };
      }
      return { ...p, messages: msgs };
    });
  }, []);

  const setStoryboard = useCallback((sb: Storyboard) => {
    setProject((p) => ({
      ...p,
      storyboard: sb,
      // A new storyboard invalidates previously completed/failed outputs.
      videoTask:
        p.videoTask?.status === "pending" || p.videoTask?.status === "processing"
          ? p.videoTask
          : null,
    }));
  }, []);

  const setVideoTask = useCallback((task: VideoTask) => {
    setProject((p) => ({ ...p, videoTask: task }));
  }, []);

  const updateVideoTask = useCallback(
    (taskId: string, updates: Partial<VideoTask>) => {
      setProject((p) => {
        if (!p.videoTask || p.videoTask.id !== taskId) return p;
        return { ...p, videoTask: { ...p.videoTask, ...updates } };
      });
    },
    []
  );

  const addImage = useCallback((img: UploadedImage) => {
    setProject((p) => ({
      ...p,
      uploadedImages: [...p.uploadedImages, img],
    }));
  }, []);

  const setSeedanceVersion = useCallback((v: SeedanceVersion) => {
    setProject((p) => ({ ...p, seedanceVersion: v }));
  }, []);

  const reset = useCallback(() => {
    setProject(createEmptyProject());
  }, []);

  return {
    project,
    addMessage,
    updateLastAssistantMessage,
    setStoryboard,
    setVideoTask,
    updateVideoTask,
    addImage,
    setSeedanceVersion,
    reset,
  };
}
