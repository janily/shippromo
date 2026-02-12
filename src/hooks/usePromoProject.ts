import { useState, useEffect, useCallback } from "react";
import type {
  PromoProject,
  ChatMessage,
  Storyboard,
  VideoTask,
  UploadedImage,
} from "~/types/promo";

const STORAGE_KEY = "promo-project";

function createEmptyProject(): PromoProject {
  return {
    id: crypto.randomUUID(),
    messages: [],
    storyboard: null,
    videoTasks: [],
    uploadedImages: [],
    createdAt: Date.now(),
  };
}

function loadProject(): PromoProject {
  if (typeof window === "undefined") return createEmptyProject();
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return createEmptyProject();
}

export function usePromoProject() {
  const [project, setProject] = useState<PromoProject>(loadProject);

  useEffect(() => {
    if (typeof window === "undefined") return;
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
    setProject((p) => ({ ...p, storyboard: sb }));
  }, []);

  const addVideoTask = useCallback((task: VideoTask) => {
    setProject((p) => ({
      ...p,
      videoTasks: [...p.videoTasks, task],
    }));
  }, []);

  const updateVideoTask = useCallback(
    (taskId: string, updates: Partial<VideoTask>) => {
      setProject((p) => ({
        ...p,
        videoTasks: p.videoTasks.map((t) =>
          t.id === taskId ? { ...t, ...updates } : t
        ),
      }));
    },
    []
  );

  const addImage = useCallback((img: UploadedImage) => {
    setProject((p) => ({
      ...p,
      uploadedImages: [...p.uploadedImages, img],
    }));
  }, []);

  const reset = useCallback(() => {
    setProject(createEmptyProject());
  }, []);

  return {
    project,
    addMessage,
    updateLastAssistantMessage,
    setStoryboard,
    addVideoTask,
    updateVideoTask,
    addImage,
    reset,
  };
}
