import { useEffect, useRef } from "react";
import type { ChatMessage as ChatMessageType, UploadedImage } from "~/types/promo";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { Sparkle } from "@phosphor-icons/react";
import { ImageThumbnail } from "./ImageThumbnail";

interface ChatPanelProps {
  messages: ChatMessageType[];
  streamingContent: string;
  isStreaming: boolean;
  isUploading: boolean;
  hasImages: boolean;
  autoAttachFirstMessageImages: boolean;
  uploadedImages: UploadedImage[];
  onSend: (content: string, images?: UploadedImage[]) => void;
  onUploadImages: (files: File[]) => Promise<UploadedImage[]>;
  onStop: () => void;
}

export function ChatPanel({
  messages,
  streamingContent,
  isStreaming,
  isUploading,
  hasImages,
  autoAttachFirstMessageImages,
  uploadedImages,
  onSend,
  onUploadImages,
  onStop,
}: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages or streaming content
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  return (
    <div
      className="grid h-full min-h-0"
      style={{ gridTemplateRows: "minmax(0, 1fr) auto" }}
    >
      {/* Messages */}
      <div ref={scrollRef} className="min-h-0 overflow-y-auto py-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center px-4">
            <div className="w-full max-w-lg rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-muted-foreground">
              <div className="mb-3 flex items-center gap-2 text-foreground">
                <Sparkle size={18} className="text-primary" />
                <span className="font-heading font-semibold">Start your promo brief</span>
              </div>
              {hasImages ? (
                <>
                  <p className="text-foreground">
                    Screenshots are ready. Add one concise brief and generate storyboard.
                  </p>
                  <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
                    {uploadedImages.slice(0, 4).map((img) => (
                      <ImageThumbnail key={img.id} image={img} />
                    ))}
                    {uploadedImages.length > 4 && (
                      <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-xs text-muted-foreground">
                        +{uploadedImages.length - 4}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p>Upload product screenshots to begin.</p>
                  <p className="mt-2 text-xs">
                    A good start is 2-4 key screens: landing, core workflow, and outcome.
                  </p>
                </>
              )}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => {
              // If this is the last assistant message and we're streaming, show streaming content
              const isLastAssistant =
                msg.role === "assistant" &&
                i === messages.length - 1 &&
                isStreaming;

              return (
                <ChatMessage
                  key={msg.id}
                  message={
                    isLastAssistant
                      ? { ...msg, content: streamingContent || msg.content }
                      : msg
                  }
                />
              );
            })}
          </>
        )}
      </div>

      {/* Input */}
      <ChatInput
        onSend={onSend}
        onUploadImages={onUploadImages}
        isStreaming={isStreaming}
        isUploading={isUploading}
        hasImages={hasImages}
        autoAttachFirstMessageImages={autoAttachFirstMessageImages}
        onStop={onStop}
      />
    </div>
  );
}
