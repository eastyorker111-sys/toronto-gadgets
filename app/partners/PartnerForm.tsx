"use client";
// Ask for a partner link: emailed to the shop inbox (worker/partner.ts). We add each partner ourselves.
import { useEffect, useRef, useState } from "react";
// @ts-ignore plain JS module shared with the Worker
import { PARTNER_TYPES } from "../../shop/refs.mjs";

const FAILED = "That did not go through. Please send it on WhatsApp or email info@torontogadgets.com.";
export default function PartnerForm() {
  const [type, setType] = useState<string>(PARTNER_TYPES[0]);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [about, setAbout] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const hp = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state === "done") box.current?.scrollIntoView({ block: "center" }); }, [state]);
  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setState("sending");
    let problem = "";
    try {
      const r = await fetch("/api/partner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, name, contact: contact.trim(), about, website: hp.current?.value ?? "" }) });
      if (!r.ok) problem = (await r.json().catch(() => ({}))).error || FAILED;
    } catch { problem = FAILED; }
    setError(problem); setState(problem ? "idle" : "done");
  }
  if (state === "done") return (
    <div ref={box} className="rp-pick ct-form" role="status"><h2>Got it. Thank you!</h2><p>We&apos;ll write to you at {contact} about your link.</p></div>
  );
  return (
    <form className="rp-pick ct-form" onSubmit={send} aria-labelledby="pt-form-h">
      <h2 id="pt-form-h">Ask for your link</h2>
      <div className="q" role="group" aria-label="What do you do?">
        {PARTNER_TYPES.map((t: string) => <button key={t} type="button" aria-pressed={t === type} onClick={() => setType(t)}>{t}</button>)}
      </div>
      <label>Tell us a little about your work (optional)
        <textarea rows={3} maxLength={600} value={about} placeholder="Who you help, where, and your website if you have one." onChange={(e) => setAbout(e.target.value)} />
      </label>
      <div className="go">
        <label>Your name or business name
          <input value={name} required minLength={2} maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        </label>
        <label>Your email or phone
          <input value={contact} required maxLength={250} autoComplete="email" placeholder="Where we answer you" onChange={(e) => setContact(e.target.value)} />
        </label>
        <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        <button className="mbtn c" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send →"}</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <p className="alt">Free to join. We only use your contact to answer you.</p>
    </form>
  );
}
