import type { Storyboard, VideoTask, UploadedImage, SeedanceVersion } from "~/types/promo";
import { StoryboardTable } from "./StoryboardTable";
import { VideoPlayer } from "./VideoPlayer";
import { Button } from "~/components/ui/button";
import { FilmStrip, Play, CircleNotch } from "@phosphor-icons/react";

interface StoryboardPanelProps {
  storyboard: Storyboard | null;
  videoTask: VideoTask | null;
  uploadedImages: UploadedImage[];
  seedanceVersion: SeedanceVersion;
  onVersionChange: (v: SeedanceVersion) => void;
  onGenerateVideo: () => void;
}

export function StoryboardPanel({
  storyboard,
  videoTask,
  uploadedImages,
  seedanceVersion,
  onVersionChange,
  onGenerateVideo,
}: StoryboardPanelProps) {
  if (!storyboard) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
        <FilmStrip size={40} className="opacity-40" />
        <p className="text-sm text-center px-8">
          Describe your product in the chat to generate a storyboard
        </p>
      </div>
    );
  }

  const isGenerating =
    videoTask?.status === "pending" || videoTask?.status === "processing";
  const isCompleted = videoTask?.status === "completed";
  const isFailed = videoTask?.status === "failed";
  const hasImage = uploadedImages.length > 0;
  const hasCombinedPrompt = !!storyboard.combinedPrompt;
  const canGenerate = hasImage && hasCombinedPrompt && !isGenerating;

  return (
    <div className="flex flex-col h-full">
      {/* Version toggle */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-white/10">
        <span className="text-xs text-muted-foreground">Seedance</span>
        <div className="flex rounded-md border border-white/10 overflow-hidden">
          {(["1.5", "2.0"] as const).map((v) => (
            <button
              key={v}
              onClick={() => onVersionChange(v)}
              className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                seedanceVersion === v
                  ? "bg-primary text-primary-foreground"
                  : "bg-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              v{v}
            </button>
          ))}
        </div>
        <span className="text-[10px] text-muted-foreground ml-auto">
          max {seedanceVersion === "2.0" ? "15s" : "12s"}
        </span>
      </div>

      {/* Storyboard table */}
      <div className="flex-1 overflow-y-auto p-4">
        <StoryboardTable storyboard={storyboard} uploadedImages={uploadedImages} />
      </div>

      {/* Bottom: Generate button + video preview */}
      <div className="border-t border-white/10 p-4 space-y-3">
        {isCompleted && videoTask?.videoUrl ? (
          <div className="space-y-3">
            <VideoPlayer src={videoTask.videoUrl} />
            <Button
              size="sm"
              variant="outline"
              onClick={onGenerateVideo}
              className="w-full gap-1.5"
            >
              <Play size={14} />
              Regenerate Video
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Button
              size="sm"
              variant={isFailed ? "destructive" : "default"}
              onClick={onGenerateVideo}
              disabled={!canGenerate}
              className="w-full gap-1.5"
            >
              {isGenerating ? (
                <>
                  <CircleNotch size={14} className="animate-spin" />
                  {videoTask?.progress
                    ? `Generating ${Math.round(videoTask.progress * 100)}%`
                    : "Generating..."}
                </>
              ) : isFailed ? (
                <>
                  <Play size={14} />
                  Retry
                </>
              ) : (
                <>
                  <Play size={14} />
                  Generate Video ({storyboard.totalDuration}s)
                </>
              )}
            </Button>
            {!hasImage && (
              <p className="text-xs text-muted-foreground text-center">
                Upload a reference image first
              </p>
            )}
            {!hasCombinedPrompt && hasImage && (
              <p className="text-xs text-muted-foreground text-center">
                Storyboard missing combined prompt — regenerate via chat
              </p>
            )}
            {isFailed && videoTask?.error && (
              <p className="text-xs text-red-400 text-center">
                {videoTask.error}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
