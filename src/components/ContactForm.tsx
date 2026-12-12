"use client";

import { useState, type FormEvent } from "react";
import { services, site, whatsappLink } from "@/lib/site";
import { trackLead } from "@/lib/track";
import { WhatsAppIcon } from "./Buttons";

const budgets = ["Under AED 5k", "AED 5k–15k", "AED 15k–50k", "AED 50k+", "Not sure yet"];

/**
 * Sends the brief to WhatsApp (or email) prefilled.
 * TODO: connect to a form backend (Resend, Formspree, or a Next.js route) to also store leads.
 */
export function ContactForm() {
  const [picked, setPicked] = useState<string[]>([]);
  const [budget, setBudget] = useState(budgets[4]);

  const toggle = (t: string) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  const compose = (form: HTMLFormElement) => {
    const data = new FormData(form);
    return [
      `Hi Tecviziq, I'm ${data.get("name")}${data.get("company") ? ` from ${data.get("company")}` : ""}.`,
      picked.length ? `Interested in: ${picked.join(", ")}.` : "",
      `Budget: ${budget}.`,
      `${data.get("message")}`,
      `Email: ${data.get("email")}`,
    ]
      .filter(Boolean)
      .join("\n");
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    trackLead("contact_form_whatsapp");
    window.open(whatsappLink(compose(e.currentTarget)), "_blank", "noopener,noreferrer");
  };

  const onEmail = (form: HTMLFormElement | null) => {
    if (!form || !form.reportValidity()) return;
    trackLead("contact_form_email");
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent("New project enquiry")}&body=${encodeURIComponent(compose(form))}`;
  };

  const field =
    "w-full border-b border-line bg-transparent py-3 text-cream placeholder:text-muted/60 transition-colors focus:border-fg focus:outline-none";
  const chip = (on: boolean) =>
    `rounded-full border px-4 py-2 text-sm transition-colors ${on ? "border-fg bg-fg text-bg" : "border-line text-cream/80 hover:border-bronze"}`;

  return (
    <form onSubmit={onSubmit} className="space-y-10">
      <div className="grid gap-8 sm:grid-cols-2">
        <label className="block">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Your name *</span>
          <input name="name" required autoComplete="name" className={field} placeholder="Full name" />
        </label>
        <label className="block">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Email *</span>
          <input name="email" type="email" required autoComplete="email" className={field} placeholder="you@company.com" />
        </label>
        <label className="block sm:col-span-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Company</span>
          <input name="company" autoComplete="organization" className={field} placeholder="Brand or company name" />
        </label>
      </div>

      <fieldset>
        <legend className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">What do you need?</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {services.map((s) => (
            <button type="button" key={s.slug} aria-pressed={picked.includes(s.title)} onClick={() => toggle(s.title)} className={chip(picked.includes(s.title))}>
              {s.title}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Budget</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {budgets.map((b) => (
            <button type="button" key={b} aria-pressed={budget === b} onClick={() => setBudget(b)} className={chip(budget === b)}>
              {b}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-bronze">Tell us about the project *</span>
        <textarea name="message" required rows={4} className={`${field} resize-none`} placeholder="Goals, timeline, links..." />
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-3 rounded-full bg-fg px-7 py-4 text-sm font-medium text-bg transition-all hover:bg-burgundy hover:shadow-[0_12px_30px_-12px_rgb(108_21_30/0.55)]"
        >
          <WhatsAppIcon /> Send via WhatsApp
        </button>
        <button
          type="button"
          onClick={(e) => onEmail(e.currentTarget.form)}
          className="rounded-full border border-bronze/50 px-7 py-4 text-sm text-fg transition-colors hover:border-fg"
        >
          Send by email instead
        </button>
      </div>
    </form>
  );
}
