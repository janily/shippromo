import type { Storyboard, VideoTask, UploadedImage, SeedanceVersion } from "~/types/promo";
import { StoryboardTable } from "./StoryboardTable";
import { VideoPlayer } from "./VideoPlayer";
import { Button } from "~/components/ui/button";
import { FilmStrip, Play, CircleNotch, DownloadSimple, WarningCircle } from "@phosphor-icons/react";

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
  const isGenerating =
    videoTask?.status === "pending" || videoTask?.status === "processing";
  const isCompleted = videoTask?.status === "completed";
  const isFailed = videoTask?.status === "failed";
  const hasImage = uploadedImages.length > 0;
  const hasCombinedPrompt = !!storyboard?.combinedPrompt;
  const canGenerate = hasImage && hasCombinedPrompt && !isGenerating;
  const progressPercent = Math.max(
    videoTask?.status === "pending" ? 8 : 18,
    Math.min(99, Math.round((videoTask?.progress ?? 0) * 100))
  );

  if (!storyboard) {
    return (
      <div className="flex h-full items-center justify-center px-6">
        <div className="w-full max-w-md rounded-xl border border-white/10 bg-white/5 p-6 text-center">
          <FilmStrip size={36} className="mx-auto mb-3 text-primary/70" />
          <p className="text-sm text-foreground">
            {hasImage
              ? "Screenshots are ready. Describe your promo direction in chat to generate a storyboard."
              : "Upload screenshots and describe your promo direction to generate a storyboard."}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Include target audience, platform, and launch vibe for better results.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="grid h-full min-h-0"
      style={{ gridTemplateRows: "auto minmax(0, 1fr) auto" }}
    >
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
      <div className="min-h-0 overflow-y-auto p-4">
        <StoryboardTable storyboard={storyboard} uploadedImages={uploadedImages} />
      </div>

      {/* Bottom: Generate button + video preview */}
      <div className="border-t border-white/10 p-4 space-y-3">
        {isGenerating && (
          <div className="rounded-lg border border-primary/25 bg-primary/5 px-3 py-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-foreground">
                {videoTask?.status === "pending" ? "Queued for rendering" : "Rendering promo video"}
              </span>
              <span className="text-muted-foreground">{progressPercent}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">
              Usually completes in under 90 seconds.
            </p>
          </div>
        )}

        {isCompleted && videoTask?.videoUrl ? (
          <div className="space-y-3">
            <VideoPlayer src={videoTask.videoUrl} />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Button asChild size="sm" variant="secondary" className="w-full gap-1.5">
                <a href={videoTask.videoUrl} target="_blank" rel="noreferrer">
                  <DownloadSimple size={14} />
                  Download MP4
                </a>
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onGenerateVideo}
                className="w-full gap-1.5"
              >
                <Play size={14} />
                Regenerate
              </Button>
            </div>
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

            {!canGenerate && !isGenerating && (
              <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-muted-foreground space-y-1.5">
                {!hasImage && <p>Upload at least one screenshot from the chat panel first.</p>}
                {!hasCombinedPrompt && hasImage && (
                  <p>Storyboard is missing combined prompt. Ask AI to regenerate the storyboard.</p>
                )}
              </div>
            )}

            {isFailed && videoTask?.error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300 flex items-start gap-2">
                <WarningCircle size={14} className="mt-0.5 shrink-0" />
                <span>{videoTask.error}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
