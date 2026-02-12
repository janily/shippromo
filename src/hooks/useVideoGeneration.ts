import { useState, useCallback, useRef, useEffect } from "react";
import { generateVideoFn, checkVideoStatusFn } from "~/fn/promo";
import type { VideoTask, Shot } from "~/types/promo";

const POLL_INTERVAL = 3000;

interface UseVideoGenerationOptions {
  addVideoTask: (task: VideoTask) => void;
  updateVideoTask: (taskId: string, updates: Partial<VideoTask>) => void;
}

export function useVideoGeneration(options: UseVideoGenerationOptions) {
  const { addVideoTask, updateVideoTask } = options;
  const [activeTasks, setActiveTasks] = useState<Set<string>>(new Set());
  const pollTimers = useRef<Map<string, ReturnType<typeof setInterval>>>(
    new Map()
  );

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      for (const timer of pollTimers.current.values()) {
        clearInterval(timer);
      }
    };
  }, []);

  const pollStatus = useCallback(
    (taskId: string, requestId: string) => {
      const timer = setInterval(async () => {
        try {
          const result = await checkVideoStatusFn({ data: { requestId } });

          if (result.status === "completed") {
            updateVideoTask(taskId, {
              status: "completed",
              videoUrl: result.videoUrl,
              seed: result.seed,
            });
            clearInterval(timer);
            pollTimers.current.delete(taskId);
            setActiveTasks((s) => {
              const next = new Set(s);
              next.delete(taskId);
              return next;
            });
          } else if (result.status === "failed") {
            updateVideoTask(taskId, {
              status: "failed",
              error: "Video generation failed",
            });
            clearInterval(timer);
            pollTimers.current.delete(taskId);
            setActiveTasks((s) => {
              const next = new Set(s);
              next.delete(taskId);
              return next;
            });
          } else {
            updateVideoTask(taskId, {
              status: result.status,
              progress: result.progress,
            });
          }
        } catch {
          updateVideoTask(taskId, {
            status: "failed",
            error: "Failed to check status",
          });
          clearInterval(timer);
          pollTimers.current.delete(taskId);
          setActiveTasks((s) => {
            const next = new Set(s);
            next.delete(taskId);
            return next;
          });
        }
      }, POLL_INTERVAL);

      pollTimers.current.set(taskId, timer);
    },
    [updateVideoTask]
  );

  const generateVideo = useCallback(
    async (shot: Shot) => {
      if (!shot.imageRef) {
        throw new Error("Shot must have an image reference");
      }

      const taskId = crypto.randomUUID();
      const task: VideoTask = {
        id: taskId,
        shotId: shot.id,
        status: "pending",
      };

      addVideoTask(task);
      setActiveTasks((s) => new Set(s).add(taskId));

      try {
        const result = await generateVideoFn({
          data: {
            prompt: shot.prompt || shot.sceneDescription,
            imageR2Key: shot.imageRef,
            duration: shot.duration,
          },
        });

        updateVideoTask(taskId, {
          status: "processing",
          falRequestId: result.requestId,
        });

        pollStatus(taskId, result.requestId);
      } catch (err) {
        updateVideoTask(taskId, {
          status: "failed",
          error: err instanceof Error ? err.message : "Submit failed",
        });
        setActiveTasks((s) => {
          const next = new Set(s);
          next.delete(taskId);
          return next;
        });
      }
    },
    [addVideoTask, updateVideoTask, pollStatus]
  );

  return {
    generateVideo,
    isGenerating: activeTasks.size > 0,
    activeTaskCount: activeTasks.size,
  };
}
