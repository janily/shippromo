import { createFileRoute } from "@tanstack/react-router";
import { usePromoProject } from "~/hooks/usePromoProject";
import { useChat } from "~/hooks/useChat";
import { useVideoGeneration } from "~/hooks/useVideoGeneration";
import { usePromoImageUpload } from "~/hooks/usePromoImageUpload";
import { ChatPanel } from "~/components/promo/ChatPanel";
import { StoryboardPanel } from "~/components/promo/StoryboardPanel";
import { MessageSquare, Film } from "lucide-react";

export const Route = createFileRoute("/dashboard/studio")({
  component: StudioPage,
});

function StudioPage() {
  const {
    project,
    addMessage,
    updateLastAssistantMessage,
    setStoryboard,
    addVideoTask,
    updateVideoTask,
    addImage,
  } = usePromoProject();

  const { sendMessage, isStreaming, streamingContent, stopStreaming } = useChat({
    messages: project.messages,
    addMessage,
    updateLastAssistantMessage,
    setStoryboard,
  });

  const { generateVideo } = useVideoGeneration({
    addVideoTask,
    updateVideoTask,
  });

  const { uploadImages, isUploading } = usePromoImageUpload({
    addImage,
  });

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* Left: Chat */}
      <div className="w-1/2 flex flex-col border-r border-border/50">
        <div className="px-4 py-2.5 border-b border-border/50 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-primary" />
          <span className="font-heading text-sm font-semibold text-foreground">Chat</span>
        </div>
        <div className="flex-1 min-h-0">
          <ChatPanel
            messages={project.messages}
            streamingContent={streamingContent}
            isStreaming={isStreaming}
            isUploading={isUploading}
            onSend={sendMessage}
            onUploadImages={uploadImages}
            onStop={stopStreaming}
          />
        </div>
      </div>

      {/* Right: Storyboard */}
      <div className="w-1/2 flex flex-col">
        <div className="px-4 py-2.5 border-b border-border/50 flex items-center gap-2">
          <Film className="w-4 h-4 text-primary" />
          <span className="font-heading text-sm font-semibold text-foreground">Storyboard</span>
        </div>
        <div className="flex-1 min-h-0">
          <StoryboardPanel
            storyboard={project.storyboard}
            videoTasks={project.videoTasks}
            onGenerateVideo={generateVideo}
          />
        </div>
      </div>
    </div>
  );
}
