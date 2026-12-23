import Link from "next/link";
import type { ReactNode } from "react";

const INLINE = /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)|(https:\/\/[^\s)<>]+[^\s)<>.,!?;:])/g;
const linkClass = "font-medium text-burgundy underline underline-offset-2 hover:text-fg";

/** Only our own pages, https and email links become links. Anything else stays plain text. */
function anchor(label: string, href: string, key: number, onNavigate?: () => void) {
  const own = href.replace(/^https:\/\/(www\.)?tecviziq\.com(?=\/|$)/, "") || "/";
  if (/^\/(?!\/)/.test(own)) return <Link key={key} href={own} onClick={onNavigate} className={linkClass}>{label}</Link>;
  if (/^(https:\/\/|mailto:)/.test(href)) return <a key={key} href={href} target="_blank" rel="noopener noreferrer" className={`${linkClass} break-words`}>{label}</a>;
  return label;
}

function inline(text: string, onNavigate?: () => void) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={m.index} className="font-semibold">{m[1]}</strong>);
    else out.push(anchor(m[2] ?? m[4], m[3] ?? m[4], m.index, onNavigate));
    last = m.index + m[0].length;
  }
  return [...out, text.slice(last)];
}

/** Shows an answer: paragraphs, "- " and "1. " lists, bold and links. Text is never treated as HTML. */
export function ChatText({ text, onNavigate }: { text: string; onNavigate?: () => void }) {
  const blocks: { kind: "p" | "ul" | "ol"; lines: string[] }[] = [];
  let open = false;
  for (const line of text.split("\n")) {
    const item = /^\s*(?:([-*•])|\d+[.)])\s+(.*)/.exec(line);
    const kind = item ? (item[1] ? "ul" : "ol") : "p";
    if (!line.trim()) open = false;
    else {
      const last = blocks.at(-1);
      if (last?.kind === kind && (open || kind !== "p")) last.lines.push(item ? item[2] : line);
      else blocks.push({ kind, lines: [item ? item[2] : line] });
      open = true;
    }
  }
  return (
    <div className="space-y-2.5 break-words" dir="auto">
      {blocks.map((b, i) => {
        if (b.kind === "p") return <p key={i} className="whitespace-pre-line">{inline(b.lines.join("\n"), onNavigate)}</p>;
        const List = b.kind;
        return <List key={i} className={`space-y-1 ps-5 ${b.kind === "ul" ? "list-disc" : "list-decimal"}`}>{b.lines.map((l, j) => <li key={j}>{inline(l, onNavigate)}</li>)}</List>;
      })}
    </div>
  );
}
