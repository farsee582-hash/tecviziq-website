"use client";

import { useEffect, useRef, useState } from "react";
import { GROWTH, LAST_YEAR, MONTHS, PEOPLE, REGIONS, REGION_TOTALS, THIS_YEAR, TOTAL, percent, visits } from "@/lib/bi-sample";
import { DotStage, type Tip, type View } from "@/lib/dot-stage";

const met = PEOPLE.filter((p) => p.total >= p.target).length;
const ahead = THIS_YEAR.filter((n, i) => n > LAST_YEAR[i]).length;
const worst = [...REGION_TOTALS].sort((a, b) => a.total / a.target - b.total / b.target)[0];

const views: { id: View; label: string; question: string; value: string; unit: string; note: string }[] = [
  { id: "sheet", label: "The spreadsheet", question: "Where do you start?", value: String(PEOPLE.length * 12), unit: "cells to read", note: "Every answer is already in this sheet. You just can't see any of them." },
  { id: "vp", label: "Vice President", question: "Are we growing?", value: `+${GROWTH}%`, unit: "visits against last year", note: `Yes. ${ahead === 12 ? "Every month" : `${ahead} of 12 months`} beat last year. That is the board meeting covered.` },
  { id: "region", label: "Regional Manager", question: "Is every region on target?", value: percent(worst.total, worst.target), unit: `of target in ${worst.name}`, note: `No. The good total was hiding ${worst.name}, the only region that missed its target.` },
  { id: "team", label: "Team", question: "Who needs support?", value: `${met} of ${PEOPLE.length}`, unit: "people reached their target", note: `The three longest gaps are all in ${worst.name}, which points to the region rather than one person.` },
  { id: "account", label: "Account Manager", question: "How is my year going?", value: "", unit: "of my target", note: "" },
];

export function BiStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<DotStage | null>(null);
  const touched = useRef(false);
  const [view, setView] = useState<View>("sheet");
  const [person, setPerson] = useState(9);
  const [tip, setTip] = useState<Tip | null>(null);

  useEffect(() => {
    const el = canvas.current!;
    stage.current = new DotStage(el);
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => !touched.current && setView("vp"), 1800);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      stage.current?.destroy();
    };
  }, []);

  useEffect(() => stage.current?.show(view, person), [view, person]);

  const now = views.find((v) => v.id === view)!;
  const me = PEOPLE[person];
  const best = me.months.indexOf(Math.max(...me.months));
  const value = view === "account" ? percent(me.total, me.target) : now.value;
  const note = view === "account" ? `${me.name} made ${visits(me.total)} visits. Best month: ${MONTHS[best]}, with ${visits(me.months[best])}. December: ${visits(me.months[11])}.` : now.note;

  const pick = (v: View) => {
    touched.current = true;
    setTip(null);
    setView(v);
  };

  return (
    <div>
      <div role="group" aria-label="Choose who is looking" className="-mx-5 flex gap-7 overflow-x-auto border-b border-line px-5 [scrollbar-width:none] sm:mx-0 sm:gap-10 sm:px-0">
        {views.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={view === v.id}
            onClick={(e) => {
              pick(v.id);
              e.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
            }}
            className={`-mb-px shrink-0 cursor-pointer border-b-2 py-4 text-sm font-medium transition-colors sm:text-base ${view === v.id ? "border-bronze text-fg" : "border-transparent text-muted hover:text-fg"}`}
          >
            {v.label}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,9fr)] lg:gap-16">
        <div className="flex min-h-[290px] flex-col lg:min-h-0 lg:justify-between">
          <div key={view} className="animate-step motion-reduce:animate-none" aria-live="polite">
            <h2 className="font-display text-2xl leading-tight text-fg sm:text-3xl">{now.question}</h2>
            <p className="mt-6 whitespace-nowrap text-6xl font-semibold tracking-tight text-fg lg:mt-10 xl:text-7xl">{value}</p>
            <p className="mt-2 text-muted">{now.unit}</p>
            <p className="mt-6 max-w-sm leading-relaxed text-cream">{note}</p>
          </div>
          {view === "account" ? (
            <label className="mt-6 block text-sm text-muted">
              Look as
              <select
                value={person}
                onChange={(e) => {
                  touched.current = true;
                  setTip(null);
                  setPerson(Number(e.target.value));
                }}
                className="mt-2 block w-full max-w-60 cursor-pointer rounded-lg border border-fg/30 bg-bg px-4 py-3 text-base text-fg"
              >
                {PEOPLE.map((p, i) => (
                  <option key={p.name} value={i}>{`${p.name}, ${REGIONS[p.region]}`}</option>
                ))}
              </select>
            </label>
          ) : (
            view !== "sheet" && (
              <ul className="mt-6 space-y-2 text-sm text-muted">
                <li className="flex items-center gap-3"><span className="h-2.5 w-2.5 rounded-full bg-bronze" />One dot is 10 customer visits</li>
                {view !== "vp" && <li className="flex items-center gap-3"><span className="h-2.5 w-2.5 rounded-full bg-[#e0703a]" />Below target</li>}
              </ul>
            )
          )}
        </div>

        <div className="relative">
          <canvas
            ref={canvas}
            role="img"
            aria-label={`${now.label} view. ${now.question} ${value} ${now.unit}. ${note} The full numbers are in the table below.`}
            className="block h-[460px] w-full font-sans lg:h-[min(66svh,600px)]"
            onPointerMove={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              setTip(stage.current?.tip(e.clientX - b.left, e.clientY - b.top) ?? null);
            }}
            onPointerLeave={() => setTip(null)}
          />
          {tip && (
            <div
              className="pointer-events-none absolute z-10 w-max -translate-x-1/2 -translate-y-full rounded-lg bg-fg px-3.5 py-2.5 text-sm text-white"
              style={{ left: `clamp(80px, ${tip.x}px, calc(100% - 80px))`, top: Math.max(tip.y - 6, 70) }}
            >
              <p className="font-semibold">{tip.value}</p>
              <p className="text-white/80">{tip.title}</p>
              {tip.note && <p className="text-white/80">{tip.note}</p>}
            </div>
          )}
        </div>
      </div>

      <details className="mt-12 border-t border-line pt-5 text-sm">
        <summary className="cursor-pointer text-muted hover:text-fg">See the sample numbers as a table</summary>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-right tabular-nums">
            <caption className="sr-only">Customer visits by person and month. Invented figures.</caption>
            <thead className="text-muted">
              <tr>
                {["Name", "Region", ...MONTHS, "Total", "Target"].map((h, i) => (
                  <th key={h} scope="col" className={`py-2 font-medium ${i < 2 ? "text-left" : ""}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PEOPLE.map((p) => (
                <tr key={p.name} className="border-t border-line">
                  <th scope="row" className="py-2 text-left font-medium text-fg">{p.name}</th>
                  <td className="text-left">{REGIONS[p.region]}</td>
                  {p.months.map((n, i) => <td key={i}>{visits(n)}</td>)}
                  <td className="font-semibold text-fg">{visits(p.total)}</td>
                  <td>{visits(p.target)}</td>
                </tr>
              ))}
              {[["This year", THIS_YEAR], ["Last year", LAST_YEAR]].map(([label, list]) => (
                <tr key={label as string} className="border-t border-line">
                  <th scope="row" colSpan={2} className="py-2 text-left font-medium text-fg">{label as string}</th>
                  {(list as number[]).map((n, i) => <td key={i}>{visits(n)}</td>)}
                  <td className="font-semibold text-fg">{visits(label === "This year" ? TOTAL : LAST_YEAR.reduce((a, b) => a + b, 0))}</td>
                  <td />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
