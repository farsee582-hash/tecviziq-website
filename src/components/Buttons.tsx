import Link from "next/link";
import type { ReactNode } from "react";

const arrow = (
  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" fill="none" aria-hidden="true">
    <path d="M2 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function PrimaryButton({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  const cls =
    "group inline-flex items-center justify-center gap-3 rounded-full bg-fg px-6 py-3.5 text-sm font-medium text-bg transition-all duration-300 hover:bg-burgundy-bright hover:shadow-[0_12px_30px_-12px_rgb(74_71_201/0.55)]";
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
      {arrow}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
      {arrow}
    </Link>
  );
}

export function GhostButton({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  const cls =
    "group inline-flex items-center justify-center gap-3 rounded-full border border-bronze/50 bg-bg px-6 py-3.5 text-sm font-medium text-fg transition-colors duration-300 hover:border-fg hover:bg-surface";
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
      {arrow}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
      {arrow}
    </Link>
  );
}

export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.12c-.24.68-1.42 1.3-1.95 1.34-.52.05-1.01.24-3.4-.71-2.87-1.13-4.69-4.07-4.83-4.26-.14-.19-1.16-1.54-1.16-2.94 0-1.4.73-2.09 1-2.37.25-.28.55-.35.74-.35l.53.01c.17.01.4-.06.62.48.24.57.8 1.97.87 2.11.07.14.12.31.02.5-.09.19-.14.31-.28.47-.14.17-.3.37-.42.5-.14.14-.29.29-.12.57.17.28.73 1.2 1.56 1.94 1.07.95 1.98 1.25 2.26 1.39.28.14.45.12.61-.07.17-.19.71-.83.9-1.11.19-.28.38-.24.64-.14.26.09 1.65.78 1.93.92.28.14.47.21.54.33.07.12.07.68-.17 1.36Z" />
    </svg>
  );
}
