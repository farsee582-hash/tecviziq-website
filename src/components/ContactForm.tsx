"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { sendEnquiry } from "@/lib/send-enquiry";
import { services, whatsappLink } from "@/lib/site";
import { trackLead } from "@/lib/track";
import { WhatsAppIcon } from "./Buttons";
import { useSiteDetails } from "./SiteDetails";

const budgets = ["Under AED 5k", "AED 5k–15k", "AED 15k–50k", "AED 50k+", "Not sure yet"];

/**
 * Saves the enquiry for the admin panel and opens WhatsApp (or email) with the same message filled in.
 */
export function ContactForm() {
  const [picked, setPicked] = useState<string[]>([]);
  const [budget, setBudget] = useState(budgets[4]);
  const [status, setStatus] = useState("");
  const { whatsapp, email } = useSiteDetails();
  const saved = useRef(""); // last message sent, so using both buttons does not save it twice

  const toggle = (t: string) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  const compose = (form: HTMLFormElement) => {
    const data = new FormData(form);
    return [
      `Hi Tecviziq, I'm ${data.get("name")}${data.get("company") ? ` from ${data.get("company")}` : ""}.`,
      picked.length ? `Interested in: ${picked.join(", ")}.` : "",
      `Budget: ${budget}.`,
      `${data.get("message")}`,
      `Email: ${data.get("email")}`,
      data.get("phone") ? `Phone: ${data.get("phone")}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  };

  const save = async (form: HTMLFormElement, app: "WhatsApp" | "email") => {
    const body = compose(form);
    const next = app === "WhatsApp" ? "Press send in WhatsApp to start the chat." : "Press send in your email app too.";
    if (saved.current === body) return setStatus(`We have your message. ${next}`);
    saved.current = body;
    setStatus("Sending…");
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "");
    const r = await sendEnquiry({
      source: "contact",
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      company: value("company"),
      message: value("message"),
      website: value("website"),
      services: picked,
      budget,
    }).catch(() => ({ ok: false, error: "We could not save your message." }));
    if (r.ok) return setStatus(`We have your message. ${next}`);
    saved.current = "";
    setStatus(`${r.error ?? "We could not save your message."} ${next}`);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    trackLead("contact_form_whatsapp");
    window.open(whatsappLink(whatsapp, compose(e.currentTarget)), "_blank", "noopener,noreferrer");
    save(e.currentTarget, "WhatsApp");
  };

  const onEmail = (form: HTMLFormElement | null) => {
    if (!form || !form.reportValidity()) return;
    trackLead("contact_form_email");
    save(form, "email");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent("New project enquiry")}&body=${encodeURIComponent(compose(form))}`;
  };

  const field =
    "mt-2 w-full rounded-xl border border-white/15 bg-white/6 px-4 py-3 text-base text-white placeholder:text-white/45 transition-colors focus:border-bronze focus:outline-2 focus:outline-bronze";
  const chip = (on: boolean) =>
    `rounded-full border px-4 py-2 text-sm transition-colors ${on ? "border-white bg-white text-bg" : "border-white/20 bg-white/6 text-white hover:border-bronze"}`;

  return (
    <form onSubmit={onSubmit} className="glass space-y-9 rounded-[2rem] p-6 sm:p-10">
      {/* Hidden from people; automated spam fills it in. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm text-cream">Your name *</span>
          <input name="name" required maxLength={100} autoComplete="name" className={field} placeholder="Full name" />
        </label>
        <label className="block">
          <span className="text-sm text-cream">Email *</span>
          <input name="email" type="email" required autoComplete="email" className={field} placeholder="you@company.com" />
        </label>
        <label className="block">
          <span className="text-sm text-cream">Phone</span>
          <input name="phone" type="tel" autoComplete="tel" maxLength={40} className={field} placeholder="With country code" />
        </label>
        <label className="block">
          <span className="text-sm text-cream">Company</span>
          <input name="company" maxLength={120} autoComplete="organization" className={field} placeholder="Brand or company name" />
        </label>
      </div>

      <fieldset>
        <legend className="text-sm text-cream">What do you need?</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {services.map((s) => (
            <button type="button" key={s.slug} aria-pressed={picked.includes(s.title)} onClick={() => toggle(s.title)} className={chip(picked.includes(s.title))}>
              {s.title}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm text-cream">Budget</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {budgets.map((b) => (
            <button type="button" key={b} aria-pressed={budget === b} onClick={() => setBudget(b)} className={chip(budget === b)}>
              {b}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="text-sm text-cream">Tell us about the project *</span>
        <textarea name="message" required maxLength={5000} rows={4} className={`${field} resize-none`} placeholder="Goals, timeline, links..." />
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-medium text-bg transition-colors hover:bg-[#c9c8ff]"
        >
          <WhatsAppIcon /> Send via WhatsApp
        </button>
        <button
          type="button"
          onClick={(e) => onEmail(e.currentTarget.form)}
          className="rounded-full border border-white/25 bg-white/6 px-7 py-4 text-sm text-white transition-colors hover:border-bronze"
        >
          Send by email instead
        </button>
      </div>
      <p role="status" className="text-sm text-bronze empty:hidden">{status}</p>
      <p className="text-sm text-muted">
        We save these details so we can reply to you. See our{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-fg">privacy policy</Link>.
      </p>
    </form>
  );
}
