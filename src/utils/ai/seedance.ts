import { privateEnv } from "~/config/privateEnv";
import type { SeedanceVersion } from "~/types/promo";

const FAL_ENDPOINTS: Record<SeedanceVersion, string> = {
  "1.5": "https://queue.fal.run/fal-ai/bytedance/seedance/v1.5/pro/image-to-video",
  "2.0": "https://queue.fal.run/fal-ai/bytedance/seedance/v2.0/pro/image-to-video",
};

function getFalEndpoint(version: SeedanceVersion = "1.5") {
  return FAL_ENDPOINTS[version];
}

function getFalStatusEndpoint(version: SeedanceVersion = "1.5") {
  return `${FAL_ENDPOINTS[version]}/requests`;
}

function falHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Key ${privateEnv.FAL_KEY}`,
  };
}

export async function submitVideoGeneration(params: {
  prompt: string;
  imageUrl: string;
  duration?: number;
  aspectRatio?: string;
  resolution?: string;
  cameraFixed?: boolean;
  seed?: number;
  endImageUrl?: string;
  generateAudio?: boolean;
  seedanceVersion?: SeedanceVersion;
}): Promise<{ requestId: string }> {
  const response = await fetch(getFalEndpoint(params.seedanceVersion), {
    method: "POST",
    headers: falHeaders(),
    body: JSON.stringify({
      prompt: params.prompt,
      image_url: params.imageUrl,
      duration: String(params.duration ?? 5),
      aspect_ratio: params.aspectRatio ?? "16:9",
      resolution: params.resolution ?? "720p",
      camera_fixed: params.cameraFixed ?? false,
      generate_audio: params.generateAudio ?? true,
      enable_safety_checker: true,
      ...(params.seed != null && { seed: params.seed }),
      ...(params.endImageUrl && { end_image_url: params.endImageUrl }),
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Seedance submit error ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return { requestId: data.request_id };
}

export async function checkVideoStatus(requestId: string, seedanceVersion?: SeedanceVersion): Promise<{
  status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  progress?: number;
}> {
  const response = await fetch(
    `${getFalStatusEndpoint(seedanceVersion)}/${requestId}/status`,
    { headers: falHeaders() }
  );

  if (!response.ok) {
    throw new Error(`Seedance status error ${response.status}`);
  }

  return response.json();
}

export async function getVideoResult(requestId: string, seedanceVersion?: SeedanceVersion): Promise<{
  videoUrl: string;
  seed: number;
}> {
  const response = await fetch(
    `${getFalStatusEndpoint(seedanceVersion)}/${requestId}`,
    { headers: falHeaders() }
  );

  if (!response.ok) {
    throw new Error(`Seedance result error ${response.status}`);
  }

  const data = await response.json();
  return {
    videoUrl: data.video?.url ?? data.data?.video?.url,
    seed: data.seed ?? data.data?.seed ?? 0,
  };
}
