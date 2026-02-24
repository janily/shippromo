import { useState, useCallback, useRef } from "react";
import type { ChatMessage, Storyboard, Shot, SeedanceVersion } from "~/types/promo";
import { toast } from "sonner";

function tryParseStoryboard(content: string, seedanceVersion: SeedanceVersion = "1.5"): Storyboard | null {
  const jsonMatch = content.match(/```json\s*([\s\S]*?)```/);
  if (!jsonMatch) return null;

  const isV2 = seedanceVersion === "2.0";
  const maxPerShot = isV2 ? 8 : 6;
  const maxTotal = isV2 ? 15 : 12;

  try {
    const parsed = JSON.parse(jsonMatch[1]);
    if (parsed.shots && Array.isArray(parsed.shots)) {
      const shots = parsed.shots.map((s: Shot, i: number) => ({
        id: s.id ?? i + 1,
        sceneDescription: s.sceneDescription || "",
        cameraMovement: s.cameraMovement,
        duration: Math.min(maxPerShot, Math.max(2, s.duration || 3)),
        transition: s.transition || "cut",
        prompt: s.prompt || s.sceneDescription || "",
        audioDescription: s.audioDescription,
        generateAudio: s.generateAudio ?? true,
        imageIndex: s.imageIndex,
        imageRef: s.imageRef,
      }));

      const totalDuration = Math.min(
        maxTotal,
        parsed.totalDuration || shots.reduce((sum: number, s: Shot) => sum + s.duration, 0)
      );

      const combinedPrompt =
        parsed.combinedPrompt ||
        shots
          .reduce((acc: string, s: Shot) => {
            return `${acc}${acc ? " " : ""}${s.prompt || s.sceneDescription}`;
          }, "");

      return {
        id: crypto.randomUUID(),
        title: parsed.title || "Untitled Storyboard",
        shots,
        combinedPrompt,
        totalDuration,
        seedanceVersion,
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
  seedanceVersion: SeedanceVersion;
  imageCount: number;
}

export function useChat(options: UseChatOptions) {
  const { messages, addMessage, updateLastAssistantMessage, setStoryboard, seedanceVersion, imageCount } =
    options;
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    async (
      content: string,
      images?: ChatMessage["images"]
    ) => {
      // Add user message
      const userMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content,
        images,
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
      let fullContent = "";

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
          body: JSON.stringify({ messages: apiMessages, seedanceVersion, imageCount }),
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error(`Chat API error: ${response.status}`);
        }

        if (!response.body) {
          throw new Error("No response stream returned from chat API");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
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
        const finalContent = fullContent.trim()
          ? fullContent
          : "I couldn't generate a response. Please try again.";
        updateLastAssistantMessage(finalContent);

        // Try to parse storyboard from response
        const storyboard = tryParseStoryboard(finalContent, seedanceVersion);
        if (storyboard) {
          setStoryboard(storyboard);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          updateLastAssistantMessage(fullContent.trim() ? fullContent : "Generation stopped.");
          toast.info("Response generation stopped");
          return;
        }
        const errorContent = "Sorry, something went wrong. Please try again.";
        updateLastAssistantMessage(errorContent);
        toast.error("Failed to generate storyboard response");
      } finally {
        setIsStreaming(false);
        setStreamingContent("");
        abortRef.current = null;
      }
    },
    [messages, addMessage, updateLastAssistantMessage, setStoryboard, seedanceVersion, imageCount]
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return { sendMessage, isStreaming, streamingContent, stopStreaming };
}
