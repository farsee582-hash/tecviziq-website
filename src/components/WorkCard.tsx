"use client";

import Link from "next/link";
import { useState } from "react";

/** A project in the sideways gallery, with small pictures to switch between. */
export function WorkCard({ slug, name, tag, summary, pictures }: { slug: string; name: string; tag: string; summary: string; pictures: string[] }) {
  const [at, setAt] = useState(0);
  return (
    <article className="glass work">
      <div className="work-pic">
        <Link href={`/work/${slug}`} aria-label={name}>
          {pictures.map((u, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={u} src={u} alt="" loading="lazy" style={{ opacity: i === at ? 1 : 0 }} />
          ))}
        </Link>
        {pictures.length > 1 && (
          <div className="glass-dark thumbs">
            {pictures.map((u, i) => (
              <button key={u} type="button" aria-label={`Picture ${i + 1} of ${name}`} aria-pressed={i === at} onClick={() => setAt(i)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={u} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-3">
        <h3 className="h3"><Link href={`/work/${slug}`}>{name}</Link></h3>
        <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs text-white">{tag}</span>
      </div>
      <p className="mt-2 max-w-md px-3 text-sm leading-relaxed text-white/75">{summary}</p>
    </article>
  );
}
