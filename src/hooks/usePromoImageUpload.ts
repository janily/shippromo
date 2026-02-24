import { useState, useCallback } from "react";
import { getPromoImageUploadUrlFn } from "~/fn/promo";
import type { UploadedImage } from "~/types/promo";
import { toast } from "sonner";

const MAX_IMAGE_SIZE_MB = 10;
const MAX_IMAGE_SIZE = MAX_IMAGE_SIZE_MB * 1024 * 1024;
const MAX_BATCH_IMAGES = 8;

interface UsePromoImageUploadOptions {
  addImage: (img: UploadedImage) => void;
}

export function usePromoImageUpload(options: UsePromoImageUploadOptions) {
  const { addImage } = options;
  const [isUploading, setIsUploading] = useState(false);

  const uploadImageInternal = useCallback(
    async (file: File): Promise<UploadedImage> => {
      if (!file.type.startsWith("image/")) {
        throw new Error(`${file.name} is not a supported image file`);
      }
      if (file.size > MAX_IMAGE_SIZE) {
        throw new Error(`${file.name} is larger than ${MAX_IMAGE_SIZE_MB}MB`);
      }

      // Get presigned upload URL
      const { uploadUrl, key } = await getPromoImageUploadUrlFn({
        data: {
          fileName: file.name,
          contentType: file.type,
        },
      });

      // Upload to R2
      const uploadResponse = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!uploadResponse.ok) {
        throw new Error(`Failed to upload ${file.name}`);
      }

      // Create local preview
      const previewUrl = URL.createObjectURL(file);

      const image: UploadedImage = {
        id: crypto.randomUUID(),
        fileName: file.name,
        r2Key: key,
        previewUrl,
      };

      addImage(image);
      return image;
    },
    [addImage]
  );

  const uploadImage = useCallback(
    async (file: File): Promise<UploadedImage> => {
      setIsUploading(true);
      try {
        const uploaded = await uploadImageInternal(file);
        toast.success(`Uploaded ${file.name}`);
        return uploaded;
      } catch (err) {
        const message = err instanceof Error ? err.message : `Failed to upload ${file.name}`;
        toast.error(message);
        throw err;
      } finally {
        setIsUploading(false);
      }
    },
    [uploadImageInternal]
  );

  const uploadImages = useCallback(
    async (files: File[]): Promise<UploadedImage[]> => {
      if (files.length === 0) return [];

      const limitedFiles = files.slice(0, MAX_BATCH_IMAGES);
      if (files.length > MAX_BATCH_IMAGES) {
        toast.error(`You can upload up to ${MAX_BATCH_IMAGES} images at a time`);
      }

      const results: UploadedImage[] = [];

      setIsUploading(true);
      try {
        for (const file of limitedFiles) {
          try {
            const img = await uploadImageInternal(file);
            results.push(img);
          } catch (err) {
            const message =
              err instanceof Error ? err.message : `Failed to upload ${file.name}`;
            toast.error(message);
          }
        }
      } finally {
        setIsUploading(false);
      }

      if (results.length > 0) {
        toast.success(
          `Uploaded ${results.length} screenshot${results.length > 1 ? "s" : ""}`
        );
      }

      return results;
    },
    [uploadImageInternal]
  );

  return { uploadImage, uploadImages, isUploading };
}
