import { cn } from "~/lib/utils";
import type { UploadedImage } from "~/types/promo";
import { X } from "lucide-react";

interface ImageThumbnailProps {
  image: UploadedImage;
  onRemove?: () => void;
  size?: "sm" | "md";
}

export function ImageThumbnail({
  image,
  onRemove,
  size = "sm",
}: ImageThumbnailProps) {
  const src = image.previewUrl || image.publicUrl;

  return (
    <div
      className={cn(
        "relative group rounded-lg overflow-hidden border border-white/10 bg-white/5",
        size === "sm" ? "w-16 h-16" : "w-24 h-24"
      )}
    >
      {src ? (
        <img
          src={src}
          alt={image.fileName}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
          {(image.fileName ?? "image").slice(0, 8)}
        </div>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label={`Remove ${image.fileName}`}
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </div>
  );
}
