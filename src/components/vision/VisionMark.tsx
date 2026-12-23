/** Vision's face: an eye that is also a camera lens. */
export function VisionMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill="#2c2a7e" />
      <path d="M5.5 18S10 9.5 18 9.5 30.5 18 30.5 18 26 26.5 18 26.5 5.5 18 5.5 18Z" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="18" cy="18" r="4.6" fill="#fff" />
      <circle cx="19.7" cy="16.3" r="1.5" fill="#4a47c9" />
    </svg>
  );
}
