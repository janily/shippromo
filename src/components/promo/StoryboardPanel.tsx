import type { Storyboard, VideoTask, Shot } from "~/types/promo";
import { ShotCard } from "./ShotCard";
import { Film } from "lucide-react";

interface StoryboardPanelProps {
  storyboard: Storyboard | null;
  videoTasks: VideoTask[];
  onGenerateVideo: (shot: Shot) => void;
}

export function StoryboardPanel({
  storyboard,
  videoTasks,
  onGenerateVideo,
}: StoryboardPanelProps) {
  if (!storyboard) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
        <Film className="w-10 h-10 opacity-40" />
        <p className="text-sm text-center px-8">
          Describe your product in the chat to generate a storyboard
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/10">
        <h2 className="text-sm font-semibold text-foreground">
          {storyboard.title}
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          {storyboard.shots.length} shot{storyboard.shots.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Shots */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {storyboard.shots.map((shot) => {
          const task = videoTasks.find((t) => t.shotId === shot.id);
          return (
            <ShotCard
              key={shot.id}
              shot={shot}
              videoTask={task}
              onGenerate={onGenerateVideo}
            />
          );
        })}
      </div>
    </div>
  );
}
