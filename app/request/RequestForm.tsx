"use client";
// "Find me a device": sends what the shopper wants to the shop inbox (worker/wanted.ts).
// Used on /request and inside the shop when a search finds nothing.
import { useEffect, useId, useRef, useState } from "react";
import "./request.css";

const FAILED = "Your request did not go through. Please send it on WhatsApp or email info@torontogadgets.com.";

export default function RequestForm({ device: initial = "", title = "What are you looking for?" }: { device?: string; title?: string }) {
  const [device, setDevice] = useState(initial);
  const [max, setMax] = useState("");
  const [note, setNote] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const hp = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const h = useId();
  // Links like /request?device=ThinkPad+T14 arrive filled in; in the shop it follows the search box.
  useEffect(() => {
    const d = initial || (new URLSearchParams(window.location.search).get("device") || "").slice(0, 150);
    if (d) setDevice(d);
  }, [initial]);
  useEffect(() => { if (state === "done") box.current?.scrollIntoView({ block: "center" }); }, [state]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setState("sending");
    let problem = "";
    try {
      const r = await fetch("/api/request", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ device, max: Number(max) || 0, note, name, email: email.trim(), website: hp.current?.value ?? "" }),
      });
      if (!r.ok) problem = (await r.json().catch(() => ({}))).error || FAILED;
    } catch { problem = FAILED; }
    setError(problem);
    setState(problem ? "idle" : "done");
  }

  if (state === "done") {
    return (
      <div ref={box} className="rq" role="status">
        <h2>Got it. We&apos;ll take a look.</h2>
        <p>We&apos;re looking for: <b>{device}</b>. When we have something for you, we&apos;ll email {email} with the details and a price. No rush, and nothing to pay.</p>
      </div>
    );
  }
  return (
    <form className="rq" onSubmit={send} aria-labelledby={h}>
      <h2 id={h}>{title}</h2>
      <div className="f">
        <label className="w">Which device?
          <input value={device} required minLength={2} maxLength={150} placeholder="e.g. MacBook Air M2, or a light laptop for school" onChange={(e) => setDevice(e.target.value)} />
        </label>
        <label>Your budget <small>(optional)</small>
          <input type="number" inputMode="numeric" min={10} max={20000} value={max} placeholder="$" onChange={(e) => setMax(e.target.value)} />
        </label>
        <label className="w">Anything it must have? <small>(optional)</small>
          <input value={note} maxLength={600} placeholder="Size, memory, colour, touch screen…" onChange={(e) => setNote(e.target.value)} />
        </label>
        <label>Your name <small>(optional)</small>
          <input value={name} maxLength={80} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="w">Your email
          <input type="email" required maxLength={120} value={email} autoComplete="email" placeholder="you@email.com" onChange={(e) => setEmail(e.target.value)} />
        </label>
        <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Find it for me →"}</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <p className="alt">Free to ask, no need to buy. We only use your email for this request, no newsletters.</p>
    </form>
  );
}
