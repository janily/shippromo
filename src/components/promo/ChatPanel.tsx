import { useEffect, useRef } from "react";
import type { ChatMessage as ChatMessageType, UploadedImage } from "~/types/promo";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { ChatCircle } from "@phosphor-icons/react";

interface ChatPanelProps {
  messages: ChatMessageType[];
  streamingContent: string;
  isStreaming: boolean;
  isUploading: boolean;
  hasImages: boolean;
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
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto py-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
            <ChatCircle size={40} className="opacity-40" />
            <p className="text-sm">Upload your product images to get started</p>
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
        onStop={onStop}
      />
    </div>
  );
}
