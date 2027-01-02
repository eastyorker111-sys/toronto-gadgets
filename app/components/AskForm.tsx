"use client";
// One short form for the business pages: a few choices to tap, one text box and a contact.
// Goes to the shop inbox by the same path as the contact form (worker/contact.ts).
import { useEffect, useRef, useState } from "react";
import { sendMessage } from "../lib/send-message";

export type AskPick = { label: string; options: string[]; many?: boolean };

export default function AskForm({ topic, heading, picks, askLabel, askHint, org, whatsapp, done }: {
  topic: string; heading: string; picks: AskPick[]; askLabel: string; askHint: string; org: string; whatsapp: string; done: string;
}) {
  const [chosen, setChosen] = useState<Record<string, string[]>>({});
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [area, setArea] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const hp = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state === "done") { box.current?.focus({ preventScroll: true }); box.current?.scrollIntoView({ block: "center" }); } }, [state]);

  const tap = (p: AskPick, o: string) => setChosen((c) => {
    const now = c[p.label] ?? [];
    const next = now.includes(o) ? now.filter((x) => x !== o) : p.many ? [...now, o] : [o];
    return { ...c, [p.label]: next };
  });

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setState("sending");
    const message = [...picks.map((p) => `${p.label} ${chosen[p.label]?.join(", ") || "Not given"}`), `Area: ${area.trim() || "Not given"}`, "", text.trim().replace(/\t/g, " | ") || "(No details written)"].join("\n");
    const problem = await sendMessage({ topic, name, contact, message, website: hp.current?.value ?? "" });
    if (problem) setError(problem);
    setState(problem ? "idle" : "done");
  }

  if (state === "done") {
    return (
      <div ref={box} tabIndex={-1} className="rp-pick ct-form" role="status">
        <h2>Got it. Thank you!</h2>
        <p>{done} We&apos;ll answer you at {contact}.</p>
      </div>
    );
  }
  return (
    <form className="rp-pick ct-form" onSubmit={send} aria-labelledby="ask-form-h">
      <h2 id="ask-form-h">{heading}</h2>
      {picks.map((p) => (
        <div key={p.label} className="q" role="group" aria-label={p.label}>
          <span className="ask-label" aria-hidden="true">{p.label}{p.many && <small> Pick all that fit</small>}</span>
          {p.options.map((o) => <button key={o} type="button" aria-pressed={!!chosen[p.label]?.includes(o)} onClick={() => tap(p, o)}>{o}</button>)}
        </div>
      ))}
      <label>{askLabel}
        <textarea rows={5} maxLength={9000} value={text} placeholder={askHint} onChange={(e) => setText(e.target.value)} />
      </label>
      <div className="go">
        <label>{org}
          <input value={name} maxLength={100} autoComplete="organization" onChange={(e) => setName(e.target.value)} />
        </label>
        <label>Your email or phone
          <input value={contact} maxLength={250} required autoComplete="email" placeholder="Where we answer you" onChange={(e) => setContact(e.target.value)} />
        </label>
        <label>Your area (optional)
          <input value={area} maxLength={100} autoComplete="address-level2" placeholder="e.g. North York" onChange={(e) => setArea(e.target.value)} />
        </label>
        <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        <button className="mbtn c" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send →"}</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <p className="alt">Rather write or talk? <a href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp us</a> or call (437) 237-6895. We only use your contact to answer you.</p>
    </form>
  );
}
