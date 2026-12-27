"use client";
// Three easy ways to get a repair quote: call, WhatsApp, or leave a number (worker/repair-quote.ts, kind=call).
import { useEffect, useRef, useState } from "react";
import { REPAIR_PHONE } from "../data/repairs";

const ICONS = {
  call: "M5 3.5h4l1.6 4.6-2.3 1.7a12 12 0 0 0 5.9 5.9l1.7-2.3 4.6 1.6v4A2 2 0 0 1 18.4 21 15.5 15.5 0 0 1 3 5.6 2 2 0 0 1 5 3.5Z",
  chat: "M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3ZM8.5 10.5h7M8.5 13.8h4.5",
  back: "M4 5h16v14H4ZM8 9.5h8M8 13h8M8 16.2h4",
};
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={d} /></svg>;

export default function QuoteWays({ what }: { what: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [phone, setPhone] = useState("");
  const first = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (open) first.current?.focus(); }, [open]);
  useEffect(() => { if (state === "done") thanks.current?.focus(); }, [state]);
  const hello = encodeURIComponent(`Hi Toronto Gadgets, I'd like a quote for ${what}. Here's what's wrong: `);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (phone.replace(/\D/g, "").length < 10) return setError("Please enter your phone number with area code.");
    setError("");
    const form = new FormData(e.currentTarget);
    form.append("kind", "call");
    form.append("page", location.pathname);
    setState("sending");
    try {
      const r = await fetch("/api/repair-quote", { method: "POST", body: form });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error);
      setState("done");
    } catch (err) {
      setError((err instanceof Error && !(err instanceof TypeError) && err.message) || "That did not go through. Please call us at (437) 237-6895.");
      setState("idle");
    }
  }

  return (
    <section className="shell rp-ask" id="ask" aria-labelledby="rp-ask-h">
      <h2 id="rp-ask-h">Get your repair quote. <em className="it">Pick what&apos;s easy.</em></h2>
      <p>Just tell us what&apos;s wrong, in your own words. We&apos;re here to help, and you get a price before any work starts.</p>
      <div className="ways">
        <a href={`tel:${REPAIR_PHONE}`}><Icon d={ICONS.call} /><b>Call us</b><span>(437) 237-6895</span></a>
        <a href={`https://api.whatsapp.com/send?phone=${REPAIR_PHONE.slice(1)}&text=${hello}`} target="_blank" rel="noopener noreferrer"><Icon d={ICONS.chat} /><b>WhatsApp us</b><span>Write, talk or send a picture</span></a>
        <button type="button" aria-expanded={open} aria-controls="rp-back" onClick={() => setOpen(!open)}><Icon d={ICONS.back} /><b>We&apos;ll call you</b><span>Just leave your number</span></button>
      </div>
      <div id="rp-back" hidden={!open}>
        {state === "done"
          ? <p className="ok" role="status" tabIndex={-1} ref={thanks}><b>Thank you! We&apos;ll call you at {phone}.</b> Need to add something? Call us at (437) 237-6895.</p>
          : (
            <form onSubmit={send}>
              <label>Your phone number
                <input ref={first} name="phone" type="tel" value={phone} maxLength={30} required autoComplete="tel" placeholder="416 555 0123" onChange={(e) => { setPhone(e.target.value); setError(""); }} />
              </label>
              <label>Your name
                <input name="name" maxLength={80} autoComplete="name" />
              </label>
              <label className="w">What&apos;s wrong? <small>You can skip this</small>
                <textarea name="problem" rows={3} maxLength={300} placeholder="My laptop won't turn on" />
              </label>
              <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
              <button className="mbtn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Please call me →"}</button>
              {error && <p className="err" role="alert">{error}</p>}
            </form>
          )}
      </div>
      <p className="also"><a href={`sms:${REPAIR_PHONE}?&body=${hello}`}>Send a text instead</a><a href="#quote">Fill in the picture form</a></p>
    </section>
  );
}
