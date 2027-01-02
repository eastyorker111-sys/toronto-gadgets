"use client";
// "Sell us your office computers" form. Goes to the shop inbox by the same path as the contact form (worker/contact.ts).
import { useEffect, useRef, useState } from "react";
import { sendMessage } from "../lib/send-message";

const COUNTS = ["1 to 5", "6 to 20", "21 to 50", "More than 50"];
const STATES = ["All working", "Some broken", "Not sure"];
const DRIVES = ["Please wipe them", "We keep our drives", "Already erased"];
const PICKUP = ["Please pick up", "We can drop off"];

export default function SellForm({ whatsapp }: { whatsapp: string }) {
  const [count, setCount] = useState("");
  const [shape, setShape] = useState("");
  const [drives, setDrives] = useState("");
  const [pickup, setPickup] = useState("");
  const [area, setArea] = useState("");
  const [models, setModels] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const hp = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state === "done") box.current?.scrollIntoView({ block: "center" }); }, [state]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setState("sending");
    const message = [`How many: ${count || "Not given"}`, `Condition: ${shape || "Not given"}`, `Drives: ${drives || "Not given"}`, `Pickup: ${pickup || "Not given"}`, `Area: ${area.trim() || "Not given"}`, "",
      models.replace(/\t/g, " | ")].join("\n");
    const problem = await sendMessage({ topic: "Selling office computers", name, contact, message, website: hp.current?.value ?? "" });
    if (problem) setError(problem);
    setState(problem ? "idle" : "done");
  }

  if (state === "done") {
    return (
      <div ref={box} className="rp-pick ct-form" role="status">
        <h2>Got it. Thank you!</h2>
        <p>We&apos;ll look at your list and answer you at {contact}.</p>
      </div>
    );
  }
  const pick = (label: string, all: string[], now: string, set: (v: string) => void) => (
    <div className="q" role="group" aria-label={label}>
      <span className="sl-ask" aria-hidden="true">{label}</span>
      {all.map((t) => <button key={t} type="button" aria-pressed={t === now} onClick={() => set(t === now ? "" : t)}>{t}</button>)}
    </div>
  );
  return (
    <form className="rp-pick ct-form" onSubmit={send} aria-labelledby="sl-form-h">
      <h2 id="sl-form-h">What do you have?</h2>
      {pick("How many computers?", COUNTS, count, setCount)}
      {pick("Do they work?", STATES, shape, setShape)}
      {pick("What about the drives?", DRIVES, drives, setDrives)}
      {pick("Pickup or drop-off?", PICKUP, pickup, setPickup)}
      <label>Models, and anything we should know
        <textarea rows={5} required maxLength={9000} value={models} placeholder="12 ThinkPad T14 Gen 2, i5, 16 GB. Chargers included. Two have cracked screens. You can paste rows from a spreadsheet." onChange={(e) => setModels(e.target.value)} />
      </label>
      <div className="go">
        <label>Your name or company
          <input value={name} maxLength={100} autoComplete="organization" onChange={(e) => setName(e.target.value)} />
        </label>
        <label>Your email or phone
          <input value={contact} maxLength={250} required autoComplete="email" placeholder="Where we answer you" onChange={(e) => setContact(e.target.value)} />
        </label>
        <label>Your area (optional)
          <input value={area} maxLength={100} autoComplete="address-level2" placeholder="e.g. North York, 4th floor" onChange={(e) => setArea(e.target.value)} />
        </label>
        <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        <button className="mbtn c" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send →"}</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <p className="alt">Have pictures or a spreadsheet? <a href={whatsapp} target="_blank" rel="noopener noreferrer">Send them on WhatsApp</a>. We only use your contact to answer you.</p>
    </form>
  );
}
