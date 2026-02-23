import { useMemo } from "react";
import { cn } from "~/lib/utils";
import type { ChatMessage as ChatMessageType, Storyboard, Shot } from "~/types/promo";
import { ImageThumbnail } from "./ImageThumbnail";
import { StoryboardTable } from "./StoryboardTable";
import { Robot, UserCircle } from "@phosphor-icons/react";

interface ChatMessageProps {
  message: ChatMessageType;
}

function tryParseStoryboardFromJson(jsonStr: string): Storyboard | null {
  try {
    const parsed = JSON.parse(jsonStr);
    if (parsed.shots && Array.isArray(parsed.shots)) {
      const shots = parsed.shots.map((s: Shot, i: number) => ({
        id: s.id ?? i + 1,
        sceneDescription: s.sceneDescription || "",
        duration: s.duration || 3,
        transition: s.transition || "cut",
        prompt: s.prompt || "",
        audioDescription: s.audioDescription,
      }));
      return {
        id: "preview",
        title: parsed.title || "Storyboard",
        shots,
        combinedPrompt: parsed.combinedPrompt || "",
        totalDuration:
          parsed.totalDuration ||
          shots.reduce((sum: number, s: Shot) => sum + s.duration, 0),
        createdAt: 0,
        updatedAt: 0,
      };
    }
  } catch {}
  return null;
}

/** Split message content into text segments and storyboard tables */
function parseContent(content: string): Array<{ type: "text"; value: string } | { type: "storyboard"; value: Storyboard }> {
  const regex = /```json\s*([\s\S]*?)```/g;
  const parts: Array<{ type: "text"; value: string } | { type: "storyboard"; value: Storyboard }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    const sb = tryParseStoryboardFromJson(match[1]);
    if (sb) {
      if (match.index > lastIndex) {
        parts.push({ type: "text", value: content.slice(lastIndex, match.index) });
      }
      parts.push({ type: "storyboard", value: sb });
      lastIndex = match.index + match[0].length;
    }
  }

  if (lastIndex < content.length) {
    parts.push({ type: "text", value: content.slice(lastIndex) });
  }

  return parts.length > 0 ? parts : [{ type: "text", value: content }];
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";
  const parts = useMemo(
    () => (isUser ? null : parseContent(message.content)),
    [isUser, message.content]
  );

  return (
    <div
      className={cn(
        "flex gap-3 px-4 py-3",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      <div
        className={cn(
          "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
          isUser
            ? "bg-primary/20 text-primary"
            : "bg-white/10 text-muted-foreground"
        )}
      >
        {isUser ? <UserCircle size={16} /> : <Robot size={16} />}
      </div>

      <div
        className={cn(
          "max-w-[80%] rounded-xl px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "bg-primary/20 text-foreground border border-primary/20"
            : "bg-white/5 text-foreground border border-white/10"
        )}
      >
        {message.images && message.images.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-2">
            {message.images.map((img) => (
              <ImageThumbnail key={img.id} image={img} />
            ))}
          </div>
        )}

        {isUser ? (
          <div className="whitespace-pre-wrap break-words">
            {message.content}
          </div>
        ) : (
          <div className="space-y-2">
            {parts!.map((part, i) =>
              part.type === "text" ? (
                <div key={i} className="whitespace-pre-wrap break-words">
                  {part.value}
                </div>
              ) : (
                <StoryboardTable key={i} storyboard={part.value} compact />
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
