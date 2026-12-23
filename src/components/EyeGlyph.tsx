/** A small line-drawn eye that blinks now and then. Takes the current text colour. */
export function EyeGlyph({ className = "h-5 w-7", delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 28 18" className={`eye-glyph ${className}`} style={{ animationDelay: `${delay}s` }} fill="none" aria-hidden="true">
      <path d="M1.5 9S6 1.5 14 1.5 26.5 9 26.5 9 22 16.5 14 16.5 1.5 9 1.5 9Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="14" cy="9" r="3.6" fill="currentColor" />
    </svg>
  );
}
