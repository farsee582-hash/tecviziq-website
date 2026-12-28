import type { Media } from "@/lib/work-types";
import { ProjectMedia } from "./ProjectMedia";

const ratio = (m: Media) => (m.width && m.height ? m.width / m.height : 1.5);

/**
 * Splits the gallery into rows: one wide picture, then two side by side, and so on.
 * Upright pictures and videos never fill a whole row unless nothing is left to pair them with.
 */
function toRows(media: Media[]): Media[][] {
  const rows: Media[][] = [];
  let wideNext = true;
  for (let i = 0; i < media.length; ) {
    const alone: boolean = (wideNext && ratio(media[i]) >= 1.3) || i === media.length - 1;
    rows.push(media.slice(i, i + (alone ? 1 : 2)));
    i += alone ? 1 : 2;
    wideNext = !alone;
  }
  return rows;
}

/** Project pictures in full-width and paired rows. Pairs share one height, so nothing is cropped. */
export function ProjectGallery({ media, title }: { media: Media[]; title: string }) {
  const rows = toRows(media);
  return (
    <div className="space-y-4 sm:space-y-6">
      {rows.map((row, r) => (
        <div key={row[0].url} className="flex flex-col gap-4 sm:gap-6 md:flex-row md:items-start">
          {row.map((m, i) => (
            <div
              key={m.url}
              className={`min-w-0 shrink-0 basis-auto overflow-hidden rounded-2xl border border-white/15 sm:rounded-[1.75rem] md:shrink ${row.length > 1 ? "md:basis-0" : ""} ${row.length === 1 && ratio(m) < 1 ? "mx-auto w-full max-w-xl" : ""}`}
              style={{ flexGrow: ratio(m) }}
            >
              <ProjectMedia media={m} alt={`${title}, image ${rows.slice(0, r).flat().length + i + 1}`} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
