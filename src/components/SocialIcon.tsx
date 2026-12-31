import { WhatsAppIcon } from "./Buttons";

const paths: Record<string, string> = {
  LinkedIn: "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45Z",
  Facebook: "M13.7 22v-8.6h2.9l.55-3.6H13.7V7.5c0-1 .48-1.95 2.03-1.95h1.57V2.5S15.88 2.25 14.5 2.25c-2.85 0-4.7 1.73-4.7 4.85v2.7H6.65v3.6H9.8V22h3.9Z",
  X: "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z",
};

/** Icon for a social network, or its name when there is no icon for it. */
export function SocialIcon({ name }: { name: string }) {
  if (name === "WhatsApp") return <WhatsAppIcon className="h-5 w-5" />;
  if (name === "Instagram")
    return (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5.2" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    );
  return paths[name] ? <svg viewBox="0 0 24 24" className="h-[1.1rem] w-[1.1rem]" fill="currentColor" aria-hidden="true"><path d={paths[name]} /></svg> : <span className="px-4">{name}</span>;
}
