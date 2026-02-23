import { useState, useCallback, useRef, useEffect } from "react";
import { generateVideoFn, checkVideoStatusFn } from "~/fn/promo";
import type { VideoTask } from "~/types/promo";

const POLL_INTERVAL = 3000;

interface UseVideoGenerationOptions {
  setVideoTask: (task: VideoTask) => void;
  updateVideoTask: (taskId: string, updates: Partial<VideoTask>) => void;
}

export interface GenerateVideoParams {
  combinedPrompt: string;
  imageR2Key: string;
  totalDuration: number;
  generateAudio: boolean;
  seedanceVersion?: "1.5" | "2.0";
}

export function useVideoGeneration(options: UseVideoGenerationOptions) {
  const { setVideoTask, updateVideoTask } = options;
  const [isGenerating, setIsGenerating] = useState(false);
  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
    };
  }, []);

  const pollStatus = useCallback(
    (taskId: string, requestId: string, seedanceVersion?: "1.5" | "2.0") => {
      const timer = setInterval(async () => {
        try {
          const result = await checkVideoStatusFn({ data: { requestId, seedanceVersion } });

          if (result.status === "completed") {
            updateVideoTask(taskId, {
              status: "completed",
              videoUrl: result.videoUrl,
              seed: result.seed,
            });
            clearInterval(timer);
            pollTimer.current = null;
            setIsGenerating(false);
          } else if (result.status === "failed") {
            updateVideoTask(taskId, {
              status: "failed",
              error: "Video generation failed",
            });
            clearInterval(timer);
            pollTimer.current = null;
            setIsGenerating(false);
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
          pollTimer.current = null;
          setIsGenerating(false);
        }
      }, POLL_INTERVAL);

      pollTimer.current = timer;
    },
    [updateVideoTask]
  );

  const generateVideo = useCallback(
    async (params: GenerateVideoParams) => {
      const taskId = crypto.randomUUID();
      const task: VideoTask = {
        id: taskId,
        status: "pending",
      };

      setVideoTask(task);
      setIsGenerating(true);

      try {
        const maxDuration = params.seedanceVersion === "2.0" ? 15 : 12;
        const result = await generateVideoFn({
          data: {
            prompt: params.combinedPrompt,
            imageR2Key: params.imageR2Key,
            duration: Math.min(maxDuration, params.totalDuration),
            generateAudio: params.generateAudio,
            seedanceVersion: params.seedanceVersion,
          },
        });

        updateVideoTask(taskId, {
          status: "processing",
          falRequestId: result.requestId,
        });

        pollStatus(taskId, result.requestId, params.seedanceVersion);
      } catch (err) {
        updateVideoTask(taskId, {
          status: "failed",
          error: err instanceof Error ? err.message : "Submit failed",
        });
        setIsGenerating(false);
      }
    },
    [setVideoTask, updateVideoTask, pollStatus]
  );

  return {
    generateVideo,
    isGenerating,
  };
}
