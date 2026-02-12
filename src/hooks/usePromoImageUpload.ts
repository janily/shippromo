import { useState, useCallback } from "react";
import { getPromoImageUploadUrlFn } from "~/fn/promo";
import type { UploadedImage } from "~/types/promo";

interface UsePromoImageUploadOptions {
  addImage: (img: UploadedImage) => void;
}

export function usePromoImageUpload(options: UsePromoImageUploadOptions) {
  const { addImage } = options;
  const [isUploading, setIsUploading] = useState(false);

  const uploadImage = useCallback(
    async (file: File): Promise<UploadedImage> => {
      setIsUploading(true);
      try {
        // Get presigned upload URL
        const { uploadUrl, key } = await getPromoImageUploadUrlFn({
          data: {
            fileName: file.name,
            contentType: file.type,
          },
        });

        // Upload to R2
        await fetch(uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });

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
      } finally {
        setIsUploading(false);
      }
    },
    [addImage]
  );

  const uploadImages = useCallback(
    async (files: File[]): Promise<UploadedImage[]> => {
      const results: UploadedImage[] = [];
      for (const file of files) {
        const img = await uploadImage(file);
        results.push(img);
      }
      return results;
    },
    [uploadImage]
  );

  return { uploadImage, uploadImages, isUploading };
}
