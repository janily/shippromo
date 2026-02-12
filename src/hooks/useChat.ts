import { useState, useCallback, useRef } from "react";
import type { ChatMessage, Storyboard, Shot } from "~/types/promo";

function tryParseStoryboard(content: string): Storyboard | null {
  const jsonMatch = content.match(/```json\s*([\s\S]*?)```/);
  if (!jsonMatch) return null;

  try {
    const parsed = JSON.parse(jsonMatch[1]);
    if (parsed.shots && Array.isArray(parsed.shots)) {
      return {
        id: crypto.randomUUID(),
        title: parsed.title || "Untitled Storyboard",
        shots: parsed.shots.map((s: Shot, i: number) => ({
          id: s.id ?? i + 1,
          sceneDescription: s.sceneDescription || "",
          cameraMovement: s.cameraMovement || "static",
          duration: Math.min(12, Math.max(2, s.duration || 5)),
          transition: s.transition || "cut",
          imageRef: s.imageRef,
          prompt: s.prompt || s.sceneDescription || "",
        })),
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
    }
  } catch {}
  return null;
}

interface UseChatOptions {
  messages: ChatMessage[];
  addMessage: (msg: ChatMessage) => void;
  updateLastAssistantMessage: (content: string) => void;
  setStoryboard: (sb: Storyboard) => void;
}

export function useChat(options: UseChatOptions) {
  const { messages, addMessage, updateLastAssistantMessage, setStoryboard } =
    options;
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (
      content: string,
      images?: Array<{ r2Key: string }>
    ) => {
      // Add user message
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content,
        images: images as ChatMessage["images"],
        timestamp: Date.now(),
      };
      addMessage(userMsg);

      // Add placeholder assistant message
      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      };
      addMessage(assistantMsg);

      setIsStreaming(true);
      setStreamingContent("");

      const abortController = new AbortController();
      abortRef.current = abortController;

      try {
        // Build messages payload for the API
        const apiMessages = [
          ...messages,
          userMsg,
        ].map((m) => ({
          role: m.role,
          content: m.content,
          images: m.images?.map((img) => ({ r2Key: img.r2Key })),
        }));

        const response = await fetch("/api/chat/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: apiMessages }),
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error(`Chat API error: ${response.status}`);
        }

        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const dataStr = line.slice(6).trim();
            if (dataStr === "[DONE]") continue;

            try {
              const data = JSON.parse(dataStr);
              const delta = data.choices?.[0]?.delta?.content;
              if (delta) {
                fullContent += delta;
                setStreamingContent(fullContent);
              }
            } catch {}
          }
        }

        // Finalize assistant message
        updateLastAssistantMessage(fullContent);

        // Try to parse storyboard from response
        const storyboard = tryParseStoryboard(fullContent);
        if (storyboard) {
          setStoryboard(storyboard);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") return;
        const errorContent = "Sorry, something went wrong. Please try again.";
        updateLastAssistantMessage(errorContent);
      } finally {
        setIsStreaming(false);
        setStreamingContent("");
        abortRef.current = null;
      }
    },
    [messages, addMessage, updateLastAssistantMessage, setStoryboard]
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return { sendMessage, isStreaming, streamingContent, stopStreaming };
}
