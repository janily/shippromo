import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getStorage } from "~/utils/storage";
import {
  submitVideoGeneration,
  checkVideoStatus,
  getVideoResult,
} from "~/utils/ai/seedance";

// Get presigned upload URL for promo images (no auth required for prototype)
export const getPromoImageUploadUrlFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      fileName: z.string(),
      contentType: z.string(),
    })
  )
  .handler(async ({ data }) => {
    const ext = data.fileName.split(".").pop() || "";
    const key = `promo-images/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const { storage } = getStorage();
    const uploadUrl = await storage.getPresignedUploadUrl(
      key,
      data.contentType
    );
    return { uploadUrl, key };
  });

// Get presigned download URL for an image (to pass to Gemini/Seedance)
export const getPromoImageUrlFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ r2Key: z.string() }))
  .handler(async ({ data }) => {
    const { storage } = getStorage();
    const imageUrl = await storage.getPresignedUrl(data.r2Key);
    return { imageUrl };
  });

// Submit video generation to Seedance
export const generateVideoFn = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      prompt: z.string(),
      imageR2Key: z.string(),
      duration: z.number().min(2).max(15).optional(),
      aspectRatio: z.string().optional(),
      resolution: z.string().optional(),
      cameraFixed: z.boolean().optional(),
      generateAudio: z.boolean().optional(),
      seedanceVersion: z.enum(["1.5", "2.0"]).optional(),
    })
  )
  .handler(async ({ data }) => {
    const { storage } = getStorage();
    const imageUrl = await storage.getPresignedUrl(data.imageR2Key);

    const result = await submitVideoGeneration({
      prompt: data.prompt,
      imageUrl,
      duration: data.duration,
      aspectRatio: data.aspectRatio,
      resolution: data.resolution,
      cameraFixed: data.cameraFixed,
      generateAudio: data.generateAudio,
      seedanceVersion: data.seedanceVersion,
    });

    return result;
  });

// Poll video generation status
export const checkVideoStatusFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    requestId: z.string(),
    seedanceVersion: z.enum(["1.5", "2.0"]).optional(),
  }))
  .handler(async ({ data }) => {
    const status = await checkVideoStatus(data.requestId, data.seedanceVersion);

    if (status.status === "COMPLETED") {
      const result = await getVideoResult(data.requestId, data.seedanceVersion);
      return {
        status: "completed" as const,
        videoUrl: result.videoUrl,
        seed: result.seed,
      };
    }

    if (status.status === "FAILED") {
      return { status: "failed" as const };
    }

    return {
      status:
        status.status === "IN_QUEUE"
          ? ("pending" as const)
          : ("processing" as const),
      progress: status.progress,
    };
  });
