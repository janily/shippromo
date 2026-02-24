import { useState, useRef, type KeyboardEvent } from "react";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { ImageThumbnail } from "./ImageThumbnail";
import { PaperPlaneRight, ImageSquare, Stop } from "@phosphor-icons/react";
import type { UploadedImage } from "~/types/promo";

interface ChatInputProps {
  onSend: (content: string, images?: UploadedImage[]) => void;
  onUploadImages: (files: File[]) => Promise<UploadedImage[]>;
  isStreaming: boolean;
  isUploading: boolean;
  hasImages: boolean;
  autoAttachFirstMessageImages: boolean;
  onStop: () => void;
}

export function ChatInput({
  onSend,
  onUploadImages,
  isStreaming,
  isUploading,
  hasImages,
  autoAttachFirstMessageImages,
  onStop,
}: ChatInputProps) {
  const [input, setInput] = useState("");
  const [pendingImages, setPendingImages] = useState<UploadedImage[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed && pendingImages.length === 0) return;

    onSend(trimmed, pendingImages.length > 0 ? pendingImages : undefined);
    setInput("");
    setPendingImages([]);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming) handleSend();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      const uploaded = await onUploadImages(files);
      if (uploaded.length > 0) {
        setPendingImages((prev) => [...prev, ...uploaded]);
      }
    } catch {
      // Upload hook handles user-facing errors.
    }

    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePendingImage = (id: string) => {
    setPendingImages((prev) => prev.filter((img) => img.id !== id));
  };
  const helperText = autoAttachFirstMessageImages
    ? "First message will auto-attach uploaded screenshots."
    : hasImages
      ? "Enter to send, Shift+Enter for a new line."
      : undefined;

  return (
    <div className="border-t border-white/10 p-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          {hasImages
            ? "Optional: refine tone, audience, or campaign channel."
            : "Upload screenshots first to begin."}
        </p>
        <Button
          type="button"
          variant={hasImages ? "outline" : "default"}
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="shrink-0 gap-1.5"
        >
          <ImageSquare size={14} />
          {isUploading ? "Uploading..." : hasImages ? "Add Shots" : "Upload Shots"}
        </Button>
      </div>

      {pendingImages.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {pendingImages.map((img) => (
            <ImageThumbnail
              key={img.id}
              image={img}
              onRemove={() => removePendingImage(img.id)}
            />
          ))}
        </div>
      )}

      <div className="flex gap-2 items-end">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            hasImages
              ? "Add a brief direction (optional)..."
              : "Upload screenshots first..."
          }
          className="min-h-[44px] max-h-[160px] resize-none"
          rows={1}
        />

        {isStreaming ? (
          <Button
            type="button"
            variant="destructive"
            size="icon"
            onClick={onStop}
            aria-label="Stop generating"
            className="flex-shrink-0"
          >
            <Stop size={16} />
          </Button>
        ) : (
          <Button
            type="button"
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() && pendingImages.length === 0}
            aria-label="Send message"
            className="flex-shrink-0"
          >
            <PaperPlaneRight size={16} />
          </Button>
        )}
      </div>

      {helperText && (
        <p className="mt-2 text-[11px] text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}
