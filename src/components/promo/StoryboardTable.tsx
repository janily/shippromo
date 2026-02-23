import type { Storyboard, UploadedImage } from "~/types/promo";
import { Clock } from "@phosphor-icons/react";

interface StoryboardTableProps {
  storyboard: Storyboard;
  uploadedImages?: UploadedImage[];
  compact?: boolean;
}

export function StoryboardTable({ storyboard, uploadedImages, compact }: StoryboardTableProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground">
          {storyboard.title}
        </span>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock size={12} />
          {storyboard.totalDuration}s
        </span>
      </div>

      <div className="border border-white/10 rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-white/5">
              <th className="px-3 py-1.5 text-left font-medium text-muted-foreground w-14">
                Shot
              </th>
              {uploadedImages && uploadedImages.length > 0 && (
                <th className="px-3 py-1.5 text-left font-medium text-muted-foreground w-16">
                  Image
                </th>
              )}
              <th className="px-3 py-1.5 text-left font-medium text-muted-foreground">
                Scene
              </th>
              <th className="px-3 py-1.5 text-right font-medium text-muted-foreground w-14">
                Duration
              </th>
              <th className="px-3 py-1.5 text-right font-medium text-muted-foreground w-20">
                Transition
              </th>
            </tr>
          </thead>
          <tbody>
            {storyboard.shots.map((shot) => (
              <tr
                key={shot.id}
                className="border-b border-white/5 last:border-b-0"
              >
                <td className="px-3 py-2 text-foreground font-medium">
                  #{shot.id}
                </td>
                {uploadedImages && uploadedImages.length > 0 && (
                  <td className="px-3 py-2">
                    {shot.imageIndex != null && uploadedImages[shot.imageIndex] && (
                      <img
                        src={uploadedImages[shot.imageIndex].previewUrl}
                        alt={`Shot ${shot.id}`}
                        className="w-10 h-10 rounded object-cover"
                      />
                    )}
                  </td>
                )}
                <td className="px-3 py-2">
                  <div className="text-foreground">{shot.sceneDescription}</div>
                  {!compact && shot.audioDescription && (
                    <div className="text-muted-foreground/70 italic mt-0.5">
                      {shot.audioDescription}
                    </div>
                  )}
                </td>
                <td className="px-3 py-2 text-right text-muted-foreground">
                  {shot.duration}s
                </td>
                <td className="px-3 py-2 text-right text-muted-foreground">
                  {shot.transition}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
