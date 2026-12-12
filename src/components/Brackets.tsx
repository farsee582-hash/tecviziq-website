/** Corner-bracket frame, the ChainGPT-style detail, in bronze. */
export function Brackets({ className = "", size = 14 }: { className?: string; size?: number }) {
  const s = `${size}px`;
  const base = "pointer-events-none absolute border-bronze/70";
  return (
    <span aria-hidden="true" className={className}>
      <span className={`${base} left-0 top-0 border-l border-t`} style={{ width: s, height: s }} />
      <span className={`${base} right-0 top-0 border-r border-t`} style={{ width: s, height: s }} />
      <span className={`${base} bottom-0 left-0 border-b border-l`} style={{ width: s, height: s }} />
      <span className={`${base} bottom-0 right-0 border-b border-r`} style={{ width: s, height: s }} />
    </span>
  );
}
