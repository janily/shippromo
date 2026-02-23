import { createFileRoute } from "@tanstack/react-router";
import { useCallback } from "react";
import { usePromoProject } from "~/hooks/usePromoProject";
import { useChat } from "~/hooks/useChat";
import { useVideoGeneration } from "~/hooks/useVideoGeneration";
import { usePromoImageUpload } from "~/hooks/usePromoImageUpload";
import { ChatPanel } from "~/components/promo/ChatPanel";
import { StoryboardPanel } from "~/components/promo/StoryboardPanel";
import { ChatCircle, FilmStrip } from "@phosphor-icons/react";

export const Route = createFileRoute("/dashboard/studio")({
  component: StudioPage,
});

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
  } = usePromoProject();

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

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* Left: Chat */}
      <div className="w-1/2 flex flex-col border-r border-border/50">
        <div className="px-4 py-2.5 border-b border-border/50 flex items-center gap-2">
          <ChatCircle size={16} className="text-primary" />
          <span className="font-heading text-sm font-semibold text-foreground">Chat</span>
        </div>
        <div className="flex-1 min-h-0">
          <ChatPanel
            messages={project.messages}
            streamingContent={streamingContent}
            isStreaming={isStreaming}
            isUploading={isUploading}
            hasImages={project.uploadedImages.length > 0}
            onSend={sendMessage}
            onUploadImages={uploadImages}
            onStop={stopStreaming}
          />
        </div>
      </div>

      {/* Right: Storyboard */}
      <div className="w-1/2 flex flex-col">
        <div className="px-4 py-2.5 border-b border-border/50 flex items-center gap-2">
          <FilmStrip size={16} className="text-primary" />
          <span className="font-heading text-sm font-semibold text-foreground">Storyboard</span>
        </div>
        <div className="flex-1 min-h-0">
          <StoryboardPanel
            storyboard={project.storyboard}
            videoTask={project.videoTask}
            uploadedImages={project.uploadedImages}
            seedanceVersion={project.seedanceVersion}
            onVersionChange={setSeedanceVersion}
            onGenerateVideo={handleGenerateVideo}
          />
        </div>
      </div>
    </div>
  );
}
