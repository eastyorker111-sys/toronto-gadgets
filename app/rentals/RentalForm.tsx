"use client";
// Laptop rental request. Goes to the shop inbox through the contact form's route (worker/contact.ts).
import { useEffect, useId, useRef, useState } from "react";
// @ts-ignore plain JS module shared with the tests
import { KINDS, MAX_QTY, USES, daysLabel, rentalMessage, rentalProblem, today } from "../../shop/rental.mjs";
import { sendMessage } from "../lib/send-message";
import "../request/request.css";
import "./rentals.css";

const START = { use: USES[0] as string, qty: "", from: "", to: "", kind: KINDS[0] as string, software: "", delivery: false, place: "", org: "", notes: "" };

export default function RentalForm() {
  const [r, setR] = useState(START);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [min, setMin] = useState(""); // set in the browser: the page itself is built ahead of time
  const hp = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const set = <K extends keyof typeof START>(k: K, v: (typeof START)[K]) => setR((old) => ({ ...old, [k]: v }));
  useEffect(() => setMin(today()), []);
  useEffect(() => { if (state === "done") box.current?.scrollIntoView({ block: "center" }); }, [state]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const wrong = rentalProblem(r);
    setError(wrong);
    if (wrong) return;
    setState("sending");
    const problem = await sendMessage({ ...rentalMessage(r), name, contact, website: hp.current?.value ?? "" });
    setError(problem);
    setState(problem ? "idle" : "done");
  }

  if (state === "done") {
    return (
      <div ref={box} className="rq" role="status">
        <h2>Got it. Thank you!</h2>
        <p>We’ll check what we have for your dates and answer you at {contact}. Nothing is booked until you say yes.</p>
      </div>
    );
  }
  const length = r.from && r.to ? daysLabel(r.from, r.to) : "";
  return (
    <form className="rq rn" onSubmit={send} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>Tell us what you need</h2>
      <fieldset className="ch">
        <legend>What’s it for?</legend>
        {(USES as string[]).map((u) => (
          <label key={u}><input type="radio" name={`${id}-use`} checked={r.use === u} onChange={() => set("use", u)} /><span>{u}</span></label>
        ))}
      </fieldset>
      <div className="f">
        <label>How many laptops?
          <input type="number" inputMode="numeric" required min={1} max={MAX_QTY} step={1} value={r.qty} onChange={(e) => set("qty", e.target.value)} />
        </label>
        <label>First day
          <input type="date" required min={min} value={r.from} onChange={(e) => set("from", e.target.value)} />
        </label>
        <label>Last day {length && <small aria-live="polite">({length})</small>}
          <input type="date" required min={r.from || min} value={r.to} onChange={(e) => set("to", e.target.value)} />
        </label>
      </div>
      <div className="f">
        <label>Kind of laptop
          <select value={r.kind} onChange={(e) => set("kind", e.target.value)}>
            {(KINDS as string[]).map((k) => <option key={k}>{k}</option>)}
          </select>
        </label>
        <label>Software or extras <small>(optional)</small>
          <input value={r.software} maxLength={300} placeholder="e.g. Zoom, a mouse for each" onChange={(e) => set("software", e.target.value)} />
        </label>
      </div>
      <fieldset className="ch">
        <legend>Getting them to you</legend>
        <label><input type="radio" name={`${id}-get`} checked={!r.delivery} onChange={() => set("delivery", false)} /><span>I’ll pick up in East York</span></label>
        <label><input type="radio" name={`${id}-get`} checked={r.delivery} onChange={() => set("delivery", true)} /><span>Ask about delivery</span></label>
      </fieldset>
      {r.delivery && (
        <div className="f">
          <label>Where to?
            <input required value={r.place} maxLength={200} placeholder="Venue, address or postal code" onChange={(e) => set("place", e.target.value)} />
          </label>
        </div>
      )}
      <div className="f">
        <label>Your name
          <input required value={name} maxLength={100} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        </label>
        <label>Company or group <small>(optional)</small>
          <input value={r.org} maxLength={150} autoComplete="organization" onChange={(e) => set("org", e.target.value)} />
        </label>
        <label>Your email or phone
          <input required value={contact} maxLength={250} autoComplete="email" placeholder="Where we answer you" onChange={(e) => setContact(e.target.value)} />
        </label>
      </div>
      <div className="f">
        <label>Anything else? <small>(optional)</small>
          <textarea rows={3} maxLength={2000} value={r.notes} onChange={(e) => set("notes", e.target.value)} />
        </label>
        <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Ask for a rental quote →"}</button>
      <p className="alt">Free to ask, and nothing is booked yet. We only use your contact to answer you.</p>
    </form>
  );
}
