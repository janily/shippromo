// Core types for ShipPromo

export type SeedanceVersion = "1.5" | "2.0";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  images?: UploadedImage[];
  timestamp: number;
}

export interface UploadedImage {
  id: string;
  fileName: string;
  r2Key: string;
  previewUrl?: string;
  publicUrl?: string;
}

export interface Shot {
  id: number;
  sceneDescription: string;
  cameraMovement?: string;
  duration: number;
  transition: string;
  prompt?: string;
  audioDescription?: string;
  generateAudio?: boolean;
  imageIndex?: number;    // 对应 uploadedImages 数组索引
  imageRef?: string;      // v2.0 素材引用名 e.g. "@product_front"
}

export interface Storyboard {
  id: string;
  title: string;
  shots: Shot[];
  combinedPrompt: string;
  totalDuration: number;
  seedanceVersion?: SeedanceVersion;
  createdAt: number;
  updatedAt: number;
}

export type VideoTaskStatus = "pending" | "processing" | "completed" | "failed";

export interface VideoTask {
  id: string;
  status: VideoTaskStatus;
  falRequestId?: string;
  videoUrl?: string;
  seed?: number;
  error?: string;
  progress?: number;
}

export interface PromoProject {
  id: string;
  messages: ChatMessage[];
  storyboard: Storyboard | null;
  videoTask: VideoTask | null;
  uploadedImages: UploadedImage[];
  seedanceVersion: SeedanceVersion;
  createdAt: number;
}
