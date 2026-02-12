// Core types for ShipPromo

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
  cameraMovement: string;
  duration: number;
  transition: string;
  imageRef?: string;
  prompt?: string;
}

export interface Storyboard {
  id: string;
  title: string;
  shots: Shot[];
  createdAt: number;
  updatedAt: number;
}

export type VideoTaskStatus = "pending" | "processing" | "completed" | "failed";

export interface VideoTask {
  id: string;
  shotId: number;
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
  videoTasks: VideoTask[];
  uploadedImages: UploadedImage[];
  createdAt: number;
}
