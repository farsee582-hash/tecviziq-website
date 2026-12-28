import type { Media } from "@/lib/work-types";

/** An uploaded photo or video. `fill` crops it to its box; otherwise it keeps its own shape. */
export function ProjectMedia({ media, alt, fill = false, eager = false, className = "" }: { media: Media; alt: string; fill?: boolean; eager?: boolean; className?: string }) {
  const shape = fill ? "absolute inset-0 h-full w-full object-cover" : "block h-auto w-full";
  if (media.type === "video") {
    return fill ? (
      <video src={`${media.url}#t=0.1`} preload="metadata" muted playsInline aria-label={alt} className={`${shape} ${className}`} />
    ) : (
      <video src={`${media.url}#t=0.1`} preload="metadata" controls playsInline aria-label={alt} width={media.width} height={media.height} className={`${shape} max-h-[85vh] bg-surface ${className}`} />
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={media.url} alt={alt} width={media.width} height={media.height} loading={eager ? "eager" : "lazy"} className={`${shape} ${className}`} />;
}
