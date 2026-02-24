import { useState, useCallback, useRef, useEffect } from "react";
import { generateVideoFn, checkVideoStatusFn } from "~/fn/promo";
import type { VideoTask } from "~/types/promo";
import { toast } from "sonner";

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

  const stopPolling = useCallback(() => {
    if (!pollTimer.current) return;
    clearInterval(pollTimer.current);
    pollTimer.current = null;
  }, []);

  useEffect(() => {
    return () => {
      stopPolling();
    };
  }, [stopPolling]);

  const pollStatus = useCallback(
    (taskId: string, requestId: string, seedanceVersion?: "1.5" | "2.0") => {
      let isChecking = false;

      const checkOnce = async () => {
        if (isChecking) return;
        isChecking = true;
        try {
          const result = await checkVideoStatusFn({ data: { requestId, seedanceVersion } });

          if (result.status === "completed") {
            updateVideoTask(taskId, {
              status: "completed",
              videoUrl: result.videoUrl,
              seed: result.seed,
            });
            stopPolling();
            setIsGenerating(false);
            toast.success("Promo video is ready");
          } else if (result.status === "failed") {
            updateVideoTask(taskId, {
              status: "failed",
              error: "Video generation failed",
            });
            stopPolling();
            setIsGenerating(false);
            toast.error("Video generation failed");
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
          stopPolling();
          setIsGenerating(false);
          toast.error("Failed to check generation status");
        } finally {
          isChecking = false;
        }
      };

      const timer = setInterval(() => {
        void checkOnce();
      }, POLL_INTERVAL);
      pollTimer.current = timer;
      void checkOnce();
    },
    [stopPolling, updateVideoTask]
  );

  const generateVideo = useCallback(
    async (params: GenerateVideoParams) => {
      if (isGenerating) return;

      stopPolling();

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

        toast.info("Video generation started. This usually takes under 90 seconds.");
        pollStatus(taskId, result.requestId, params.seedanceVersion);
      } catch (err) {
        stopPolling();
        updateVideoTask(taskId, {
          status: "failed",
          error: err instanceof Error ? err.message : "Submit failed",
        });
        setIsGenerating(false);
        toast.error(err instanceof Error ? err.message : "Failed to start generation");
      }
    },
    [isGenerating, setVideoTask, stopPolling, updateVideoTask, pollStatus]
  );

  return {
    generateVideo,
    isGenerating,
  };
}
