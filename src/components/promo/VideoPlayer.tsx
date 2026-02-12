interface VideoPlayerProps {
  src: string;
  className?: string;
}

export function VideoPlayer({ src, className }: VideoPlayerProps) {
  return (
    <video
      src={src}
      controls
      className={className || "w-full rounded-lg"}
      preload="metadata"
    >
      <track kind="captions" />
    </video>
  );
}
