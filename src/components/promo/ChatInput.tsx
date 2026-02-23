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
  onStop: () => void;
}

export function ChatInput({
  onSend,
  onUploadImages,
  isStreaming,
  isUploading,
  hasImages,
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

    const uploaded = await onUploadImages(files);
    setPendingImages((prev) => [...prev, ...uploaded]);

    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePendingImage = (id: string) => {
    setPendingImages((prev) => prev.filter((img) => img.id !== id));
  };

  return (
    <div className="border-t border-white/10 p-4">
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
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          aria-label="Attach images"
          className="flex-shrink-0"
        >
          <ImageSquare size={20} />
        </Button>

        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={hasImages ? "Describe your product and promo vision..." : "Upload product images first, or type to start..."}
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
    </div>
  );
}
