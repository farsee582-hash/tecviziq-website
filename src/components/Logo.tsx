import Link from "next/link";

/**
 * Text version of the stacked "tec / viziQ" wordmark, with the Q drawn as a mouse.
 * TODO: swap for the official SVG logo once it's in /public/logo.svg.
 */
export function MouseQ({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 32" className={className} aria-hidden="true" fill="none">
      <rect x="2" y="2" width="20" height="26" rx="10" stroke="currentColor" strokeWidth="2.6" />
      <line x1="12" y1="7" x2="12" y2="12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M17 24 L22.5 30.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <Link href="/" aria-label="Tecviziq home" className="group inline-flex flex-col leading-[0.85] select-none">
      <span className={`font-display font-semibold lowercase tracking-tight text-peach ${big ? "text-4xl" : "text-[15px]"}`}>
        tec
      </span>
      <span className={`flex items-end font-display font-semibold lowercase tracking-tight text-peach ${big ? "text-4xl" : "text-[15px]"}`}>
        vizi
        <MouseQ
          className={`text-bronze transition-transform duration-500 group-hover:-rotate-12 ${big ? "ml-0.5 h-9 w-7" : "ml-[1px] h-[15px] w-[11px]"}`}
        />
      </span>
    </Link>
  );
}
