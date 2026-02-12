import { cn } from "~/lib/utils";
import type { Shot, VideoTask } from "~/types/promo";
import { VideoPlayer } from "./VideoPlayer";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Play, Loader2, Camera, Clock, ArrowRight } from "lucide-react";

interface ShotCardProps {
  shot: Shot;
  videoTask?: VideoTask;
  onGenerate: (shot: Shot) => void;
}

export function ShotCard({ shot, videoTask, onGenerate }: ShotCardProps) {
  const isGenerating =
    videoTask?.status === "pending" || videoTask?.status === "processing";
  const isCompleted = videoTask?.status === "completed";
  const isFailed = videoTask?.status === "failed";

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">
          Shot {shot.id}
        </span>
        <div className="flex gap-1.5">
          <Badge variant="outline" className="text-xs gap-1">
            <Clock className="w-3 h-3" />
            {shot.duration}s
          </Badge>
          <Badge variant="outline" className="text-xs gap-1">
            <Camera className="w-3 h-3" />
            {shot.cameraMovement}
          </Badge>
          {shot.transition !== "cut" && (
            <Badge variant="outline" className="text-xs gap-1">
              <ArrowRight className="w-3 h-3" />
              {shot.transition}
            </Badge>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground leading-relaxed">
        {shot.sceneDescription}
      </p>

      {/* Video preview or generate button */}
      {isCompleted && videoTask?.videoUrl ? (
        <VideoPlayer src={videoTask.videoUrl} />
      ) : (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={isFailed ? "destructive" : "outline"}
            onClick={() => onGenerate(shot)}
            disabled={isGenerating || !shot.imageRef}
            className="gap-1.5"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                {videoTask?.progress
                  ? `${Math.round(videoTask.progress * 100)}%`
                  : "Generating..."}
              </>
            ) : isFailed ? (
              <>
                <Play className="w-3.5 h-3.5" />
                Retry
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Generate Video
              </>
            )}
          </Button>
          {!shot.imageRef && (
            <span className="text-xs text-muted-foreground">
              Upload a reference image first
            </span>
          )}
          {isFailed && videoTask?.error && (
            <span className="text-xs text-red-400">{videoTask.error}</span>
          )}
        </div>
      )}
    </div>
  );
}
