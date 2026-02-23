import { createFileRoute } from "@tanstack/react-router";
import { streamGeminiChat } from "~/utils/ai/gemini";
import {
  buildSystemPrompt,
  buildMessagesForGemini,
} from "~/utils/ai/prompts";
import { getStorage } from "~/utils/storage";
import type { SeedanceVersion } from "~/types/promo";

export const Route = createFileRoute("/api/chat/stream")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.json();
        const { messages, seedanceVersion = "1.5", imageCount = 0 } = body as {
          messages: Array<{
            role: string;
            content: string;
            images?: Array<{ r2Key: string }>;
          }>;
          seedanceVersion?: SeedanceVersion;
          imageCount?: number;
        };

        const { storage } = getStorage();
        const processedMessages: Array<{
          role: string;
          content: string;
          imageUrls?: string[];
        }> = [];

        for (const msg of messages) {
          const imageUrls: string[] = [];
          if (msg.images && msg.images.length > 0) {
            for (const img of msg.images) {
              const url = await storage.getPresignedUrl(img.r2Key);
              imageUrls.push(url);
            }
          }
          processedMessages.push({
            role: msg.role,
            content: msg.content,
            imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
          });
        }

        const systemPrompt = buildSystemPrompt({ seedanceVersion: seedanceVersion as SeedanceVersion, imageCount });
        const geminiMessages = buildMessagesForGemini(
          systemPrompt,
          processedMessages
        );
        const stream = await streamGeminiChat(geminiMessages);

        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        });
      },
    },
  },
});
