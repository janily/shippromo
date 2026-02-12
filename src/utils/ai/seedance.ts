import { privateEnv } from "~/config/privateEnv";

const FAL_ENDPOINT =
  "https://queue.fal.run/fal-ai/bytedance/seedance/v1/pro/image-to-video";
const FAL_STATUS_ENDPOINT =
  "https://queue.fal.run/fal-ai/bytedance/seedance/v1/pro/image-to-video/requests";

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
}): Promise<{ requestId: string }> {
  const response = await fetch(FAL_ENDPOINT, {
    method: "POST",
    headers: falHeaders(),
    body: JSON.stringify({
      prompt: params.prompt,
      image_url: params.imageUrl,
      duration: params.duration ?? 5,
      aspect_ratio: params.aspectRatio ?? "16:9",
      resolution: params.resolution ?? "720p",
      camera_fixed: params.cameraFixed ?? false,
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

export async function checkVideoStatus(requestId: string): Promise<{
  status: "IN_QUEUE" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  progress?: number;
}> {
  const response = await fetch(
    `${FAL_STATUS_ENDPOINT}/${requestId}/status`,
    { headers: falHeaders() }
  );

  if (!response.ok) {
    throw new Error(`Seedance status error ${response.status}`);
  }

  return response.json();
}

export async function getVideoResult(requestId: string): Promise<{
  videoUrl: string;
  seed: number;
}> {
  const response = await fetch(
    `${FAL_STATUS_ENDPOINT}/${requestId}`,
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
