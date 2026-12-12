import Link from "next/link";

export function MouseQ({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 32" className={className} aria-hidden="true" fill="none">
      <rect x="2" y="2" width="20" height="26" rx="10" stroke="currentColor" strokeWidth="2.6" />
      <line x1="12" y1="7" x2="12" y2="12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M17 24 L22.5 30.5" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** Official Tecviziq logo. Header uses the mark; footer uses the version with the tagline. */
export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const big = size === "lg";
  return (
    <Link href="/" aria-label="Tecviziq home" className="inline-block select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={big ? "/logo.svg" : "/logo-header.svg"}
        alt="Tecviziq"
        width={big ? 472 : 618}
        height={big ? 342 : 186}
        className={big ? "h-24 w-auto" : "h-10 w-auto sm:h-12"}
      />
    </Link>
  );
}
