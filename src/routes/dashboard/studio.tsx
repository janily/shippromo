import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { usePromoProject } from "~/hooks/usePromoProject";
import { useChat } from "~/hooks/useChat";
import { useVideoGeneration } from "~/hooks/useVideoGeneration";
import { usePromoImageUpload } from "~/hooks/usePromoImageUpload";
import { ChatPanel } from "~/components/promo/ChatPanel";
import { StoryboardPanel } from "~/components/promo/StoryboardPanel";
import {
  ChatCircle,
  FilmStrip,
  Circle,
  CheckCircle,
  Sparkle,
  ArrowsClockwise,
} from "@phosphor-icons/react";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { toast } from "sonner";
import type { UploadedImage } from "~/types/promo";

export const Route = createFileRoute("/dashboard/studio")({
  component: StudioPage,
});

type StudioPanel = "chat" | "storyboard";

function StudioPage() {
  const {
    project,
    addMessage,
    updateLastAssistantMessage,
    setStoryboard,
    setVideoTask,
    updateVideoTask,
    addImage,
    setSeedanceVersion,
    reset,
  } = usePromoProject();
  const [activePanel, setActivePanel] = useState<StudioPanel>("chat");

  const { sendMessage, isStreaming, streamingContent, stopStreaming } = useChat({
    messages: project.messages,
    addMessage,
    updateLastAssistantMessage,
    setStoryboard,
    seedanceVersion: project.seedanceVersion,
    imageCount: project.uploadedImages.length,
  });

  const { generateVideo } = useVideoGeneration({
    setVideoTask,
    updateVideoTask,
  });

  const { uploadImages, isUploading } = usePromoImageUpload({
    addImage,
  });

  const hasImages = project.uploadedImages.length > 0;
  const hasUserMessage = project.messages.some((msg) => msg.role === "user");
  const shouldAutoAttachFirstMessage = hasImages && !hasUserMessage;
  const hasStoryboard = !!project.storyboard;
  const isGeneratingVideo =
    project.videoTask?.status === "pending" || project.videoTask?.status === "processing";
  const hasCompletedVideo =
    project.videoTask?.status === "completed" && !!project.videoTask?.videoUrl;
  const canGenerateVideo = hasImages && hasStoryboard && !isGeneratingVideo;
  const currentStep = !hasImages ? 1 : !hasStoryboard ? 2 : !hasCompletedVideo ? 3 : 4;
  const currentStepLabel =
    currentStep === 1
      ? "Upload screenshots"
      : currentStep === 2
        ? "Generate storyboard"
        : currentStep === 3
          ? "Render video"
          : "Export and share";

  useEffect(() => {
    if (hasStoryboard) {
      setActivePanel("storyboard");
    }
  }, [hasStoryboard]);

  const handleGenerateVideo = useCallback(() => {
    const storyboard = project.storyboard;
    const firstImage = project.uploadedImages[0];
    if (!storyboard?.combinedPrompt || !firstImage) return;

    generateVideo({
      combinedPrompt: storyboard.combinedPrompt,
      imageR2Key: firstImage.r2Key,
      totalDuration: storyboard.totalDuration,
      generateAudio: true,
      seedanceVersion: project.seedanceVersion,
    });
  }, [project.storyboard, project.uploadedImages, project.seedanceVersion, generateVideo]);

  const handleSendMessage = useCallback(
    (content: string, images?: UploadedImage[]) => {
      const attachedImages =
        images && images.length > 0
          ? images
          : shouldAutoAttachFirstMessage
            ? project.uploadedImages
            : undefined;

      sendMessage(content, attachedImages);
    },
    [project.uploadedImages, sendMessage, shouldAutoAttachFirstMessage]
  );

  const handleResetProject = useCallback(() => {
    const confirmed = window.confirm(
      "Start a new promo project? This will clear current chat, storyboard, and generated output."
    );
    if (!confirmed) return;
    reset();
    setActivePanel("chat");
    toast.success("Started a fresh promo project");
  }, [reset]);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="border-b border-white/10 bg-background/50 px-4 py-2.5 md:px-6">
        <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-primary">
              <span className="font-semibold">Step {currentStep}/4</span>
            </div>
            <span className="text-foreground">{currentStepLabel}</span>
            <span className="hidden sm:inline text-muted-foreground">
              {hasImages
                ? `${project.uploadedImages.length} screenshot${project.uploadedImages.length > 1 ? "s" : ""}`
                : "No screenshots yet"}
            </span>
            {hasCompletedVideo && (
              <span className="inline-flex items-center gap-1 text-primary">
                <CheckCircle size={13} weight="fill" />
                Ready to export
              </span>
            )}
            {!hasCompletedVideo && hasStoryboard && (
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <Circle size={11} weight="fill" />
                Storyboard ready
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              className="gap-1.5"
              variant={canGenerateVideo ? "default" : "outline"}
              disabled={!canGenerateVideo}
              onClick={() => {
                handleGenerateVideo();
                setActivePanel("storyboard");
              }}
            >
              <Sparkle size={14} />
              {isGeneratingVideo ? "Generating..." : "Generate Promo"}
            </Button>
            <Button size="sm" variant="ghost" onClick={handleResetProject} className="gap-1.5">
              <ArrowsClockwise size={14} />
              New Project
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden p-3 md:p-4">
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-background/40 backdrop-blur-sm">
          <div className="border-b border-white/10 p-2 xl:hidden">
            <div className="grid grid-cols-2 gap-2">
              <Button
                size="sm"
                variant={activePanel === "chat" ? "default" : "outline"}
                onClick={() => setActivePanel("chat")}
              >
                Chat
              </Button>
              <Button
                size="sm"
                variant={activePanel === "storyboard" ? "default" : "outline"}
                onClick={() => setActivePanel("storyboard")}
              >
                Storyboard
              </Button>
            </div>
          </div>

          <div className="flex h-full flex-1 min-h-0 flex-col xl:flex-row">
            {/* Left: Chat */}
            <section
              className={cn(
                "flex min-h-0 flex-1 flex-col",
                activePanel === "chat" ? "flex" : "hidden xl:flex"
              )}
            >
              <div className="px-4 py-2.5 border-b border-border/50 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ChatCircle size={16} className="text-primary" />
                  <span className="font-heading text-sm font-semibold text-foreground">Creative Brief</span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {hasImages
                    ? `${project.uploadedImages.length} screenshot${project.uploadedImages.length > 1 ? "s" : ""}`
                    : "No screenshots yet"}
                </span>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <ChatPanel
                  messages={project.messages}
                  streamingContent={streamingContent}
                  isStreaming={isStreaming}
                  isUploading={isUploading}
                  hasImages={hasImages}
                  autoAttachFirstMessageImages={shouldAutoAttachFirstMessage}
                  uploadedImages={project.uploadedImages}
                  onSend={handleSendMessage}
                  onUploadImages={uploadImages}
                  onStop={stopStreaming}
                />
              </div>
            </section>

            {/* Right: Storyboard */}
            <section
              className={cn(
                "min-h-0 flex-1 flex-col border-t border-white/10 xl:border-t-0 xl:border-l border-border/50",
                activePanel === "storyboard" ? "flex" : "hidden xl:flex"
              )}
            >
              <div className="px-4 py-2.5 border-b border-border/50 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FilmStrip size={16} className="text-primary" />
                  <span className="font-heading text-sm font-semibold text-foreground">Storyboard & Render</span>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {hasStoryboard ? `${project.storyboard?.totalDuration ?? 0}s timeline` : "Awaiting storyboard"}
                </span>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <StoryboardPanel
                  storyboard={project.storyboard}
                  videoTask={project.videoTask}
                  uploadedImages={project.uploadedImages}
                  seedanceVersion={project.seedanceVersion}
                  onVersionChange={setSeedanceVersion}
                  onGenerateVideo={handleGenerateVideo}
                />
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
