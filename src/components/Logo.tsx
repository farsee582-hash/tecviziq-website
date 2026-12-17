import Link from "next/link";

/* The three pieces of the Tecviziq "Q" mark, from the official logo artwork. */
export const MARK_VIEWBOX = "325.7 168.54 185.37 463.44";
export const MARK_PIECES = [
  "M325.7 168.54H418.38V214.88L325.7 261.22Z",
  "M325.7 261.22H418.38L387.25 323.5L511.07 261.22V353.91L325.7 446.6Z",
  // Starts at a corner so the preloader's outline draws from a node.
  "M325.7 446.6h92.69c0 25.59 8.93 47.55 26.79 65.89 18.34 17.87 40.3 26.79 65.89 26.79v92.69c-51.17 0-94.86-18.1-131.07-54.31C343.79 541.46 325.7 497.78 325.7 446.6Z",
];

/** The Q mark on its own. Takes the current text colour. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} aria-hidden="true" fill="currentColor">
      {MARK_PIECES.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** Older name, kept so existing imports keep working. */
export const MouseQ = BrandMark;

/**
 * Official Tecviziq logo: Q mark, "tecviziq" wordmark and tagline.
 * Drawn inline (not as an <img>) so the text uses the site's Poppins font.
 * Positions follow the logo artwork (Artboard 1 copy 3).
 */
export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <Link href="/" aria-label="Tecviziq home" className="inline-block select-none text-burgundy">
      <svg
        viewBox="138 306 586 176"
        aria-hidden="true"
        className={big ? "h-20 w-auto" : "h-10 w-auto sm:h-12"}
        fill="currentColor"
        style={{ fontFamily: "var(--font-poppins), Poppins, sans-serif" }}
      >
        <g transform="translate(144.88 313.65) scale(0.3494) translate(-325.7 -168.54)">
          {MARK_PIECES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <text x="262.64" y="419.96" fontSize="120.88" fontWeight="600" letterSpacing="-2.42">
          tecviziq
        </text>
        <text x="293.89" y="452.76" fontSize="20.66" letterSpacing="1.03">
          Technology . Vision . Intelligence.
        </text>
      </svg>
    </Link>
  );
}
