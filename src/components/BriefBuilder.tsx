"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { sendEnquiry } from "@/lib/send-enquiry";
import { services, whatsappLink } from "@/lib/site";
import { trackLead } from "@/lib/track";
import { WhatsAppIcon } from "./Buttons";
import { useSiteDetails } from "./SiteDetails";

const budgets = ["Under AED 5k", "AED 5k–15k", "AED 15k–50k", "AED 50k+", "Not sure yet"];
const timings = ["As soon as possible", "Within a month", "In 1–3 months", "Just exploring"];

/** Three taps (what, budget, when) turn into a ready-to-send WhatsApp message. */
export function BriefBuilder() {
  const [step, setStep] = useState(0);
  const [need, setNeed] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [when, setWhen] = useState("");
  const { whatsapp } = useSiteDetails();
  const saved = useRef(""); // last brief sent, so a second click does not save it twice

  const message = [
    "Hi Tecviziq, I'd like to discuss a project.",
    `I need: ${need.join(", ")}.`,
    `Budget: ${budget}.`,
    `Timing: ${when}.`,
  ].join("\n");

  const steps = [
    { q: "What do you need?", hint: "Pick one or more" },
    { q: "What's your budget?", hint: "A rough range is fine" },
    { q: "When do you want to start?", hint: "Last one" },
  ];

  const chip = (on: boolean) =>
    `rounded-full border px-5 py-3 text-sm transition-all duration-300 ${
      on ? "border-white bg-white text-bg" : "border-white/20 bg-white/6 text-white hover:border-bronze hover:bg-white/12"
    }`;

  const reset = () => {
    setStep(0);
    setNeed([]);
    setBudget("");
    setWhen("");
  };

  return (
    <div className="spotlight glass overflow-hidden rounded-[2rem] p-6 sm:p-12">
      {/* progress */}
      <div className="relative flex items-center gap-3">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= step ? "bg-bronze" : "bg-line"}`} />
        ))}
        <span className="ml-2 text-sm tabular-nums text-muted">
          {step < 3 ? `${step + 1} of 3` : "Ready"}
        </span>
      </div>

      <div className="relative mt-10 min-h-[220px]" aria-live="polite">
        {step < 3 ? (
          <div key={step} className="animate-step">
            <h3 className="h2">{steps[step].q}</h3>
            <p className="mt-2 text-sm text-muted">{steps[step].hint}</p>

            <div className="mt-8 flex flex-wrap gap-2">
              {step === 0 &&
                services.map((s) => {
                  const on = need.includes(s.title);
                  return (
                    <button
                      key={s.slug}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setNeed((p) => (on ? p.filter((x) => x !== s.title) : [...p, s.title]))}
                      className={chip(on)}
                    >
                      {s.title}
                    </button>
                  );
                })}
              {step === 1 &&
                budgets.map((b) => (
                  <button key={b} type="button" aria-pressed={budget === b} onClick={() => (setBudget(b), setStep(2))} className={chip(budget === b)}>
                    {b}
                  </button>
                ))}
              {step === 2 &&
                timings.map((t) => (
                  <button key={t} type="button" aria-pressed={when === t} onClick={() => (setWhen(t), setStep(3))} className={chip(when === t)}>
                    {t}
                  </button>
                ))}
            </div>

            <div className="mt-10 flex items-center gap-4">
              {step > 0 && (
                <button type="button" onClick={() => setStep((s) => s - 1)} className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
                  ← Back
                </button>
              )}
              {step === 0 && (
                <button
                  type="button"
                  disabled={need.length === 0}
                  onClick={() => setStep(1)}
                  className="rounded-full bg-white px-6 py-3 text-sm font-medium text-bg transition-colors hover:bg-[#c9c8ff] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next →
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="animate-step">
            <h3 className="h2">Your brief is ready.</h3>
            <p className="mt-2 text-sm text-muted">This is what we&apos;ll receive on WhatsApp. You can add to it before sending.</p>
            <pre className="mt-6 whitespace-pre-wrap rounded-2xl border border-line bg-black/25 p-5 font-sans text-sm leading-relaxed text-cream">{message}</pre>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={whatsappLink(whatsapp, message)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackLead("brief_builder_whatsapp");
                  if (saved.current === message) return;
                  saved.current = message;
                  // WhatsApp opens either way, so a failed save must not get in the visitor's way.
                  sendEnquiry({ source: "brief", services: need, budget, timing: when }).catch(() => {});
                }}
                className="inline-flex items-center justify-center gap-3 rounded-full bg-fg px-7 py-4 text-sm font-medium text-bg transition-colors hover:bg-[#c9c8ff]"
              >
                <WhatsAppIcon /> Send on WhatsApp
              </a>
              <button type="button" onClick={reset} className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline sm:ml-4">
                Start over
              </button>
            </div>
            <p className="mt-5 text-sm text-muted">
        We also save the options you picked. See our{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-fg">privacy policy</Link>.
      </p>
          </div>
        )}
      </div>
    </div>
  );
}
