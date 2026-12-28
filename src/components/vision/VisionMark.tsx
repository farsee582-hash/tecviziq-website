import { MARK_PIECES } from "../Logo";

/** Vision's badge: the Tecviziq mark on brand indigo. */
export function VisionMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill="#4a47c9" />
      <g fill="#fff" transform="translate(18 18) scale(0.0475) translate(-418.4 -400.3)">
        {MARK_PIECES.map((d) => <path key={d} d={d} />)}
      </g>
    </svg>
  );
}
