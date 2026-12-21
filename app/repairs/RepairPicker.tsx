"use client";
// Three taps to a ready-written message: device, problem, model. Nothing is stored or sent by the site.
import { useState } from "react";
import { REPAIRS } from "../data/repairs";

const PHONE = "14372376895";

export default function RepairPicker() {
  const [key, setKey] = useState("phones");
  const [problem, setProblem] = useState("");
  const [model, setModel] = useState("");
  const repair = REPAIRS.find((r) => r.key === key)!;
  const message = `Hi Toronto Gadgets, I need a price. ${repair.name}: ${problem || "not sure what's wrong"}. Model: ${model.trim() || "I'll send it"}.`;
  const chip = (label: string, on: boolean, pick: () => void) => (
    <button key={label} type="button" aria-pressed={on} onClick={pick}>{label}</button>
  );
  return (
    <section className="shell" aria-labelledby="rp-pick-h"><div className="rp-pick">
      <h2 id="rp-pick-h">What needs fixing?</h2>
      <div className="q" role="group" aria-label="Service">
        {REPAIRS.map((r) => chip(r.name, r.key === key, () => { setKey(r.key); setProblem(""); }))}
      </div>
      <div className="q" role="group" aria-label="Problem">
        {[...repair.points, "Something else"].map((p) => chip(p, p === problem, () => setProblem(p)))}
      </div>
      <div className="go">
        <label>Model, if you know it
          <input value={model} maxLength={80} placeholder="iPhone 14, ThinkPad T14, iMac 27…" onChange={(e) => setModel(e.target.value)} />
        </label>
        <a className="mbtn c" href={`https://api.whatsapp.com/send?phone=${PHONE}&text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">Send on WhatsApp →</a>
        <a className="mbtn t" href={`sms:+${PHONE}?&body=${encodeURIComponent(message)}`}>Text us</a>
      </div>
    </div></section>
  );
}
