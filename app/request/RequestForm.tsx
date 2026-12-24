"use client";
// "Find it for me": a few taps, a few drop-downs and an email, sent to the shop inbox (worker/wanted.ts).
// Used on /request and inside the shop when a search finds nothing.
import { useEffect, useId, useRef, useState } from "react";
// @ts-ignore plain JS module shared with the Worker
import { PICKS, SPECS_FOR, guessKind, needsModel, pickLine, readPicks, requestMailto } from "../../shop/wanted.mjs";
import DealsBox from "../components/DealsBox";
// @ts-ignore plain JS module shared with the Worker
import { MAILING_ADDRESS } from "../../shop/deals.mjs";
import "./request.css";

type Key = "kind" | "use" | "cpu" | "ram" | "ssd" | "year";
const OPTIONS = PICKS as Record<Key, [string, string][]>;
const LABELS: Record<string, string> = { cpu: "Processor", ram: "RAM", ssd: "SSD", year: "Year / gen" };
const START = { kind: "laptop", use: "personal", cpu: "", ram: "", ssd: "", year: "", model: "", qty: "", max: "" };
const FAILED = "Your request did not go through. Please send it on WhatsApp or email info@torontogadgets.com.";

export default function RequestForm({ model = "", title = "What do you need?" }: { model?: string; title?: string }) {
  const [p, setP] = useState(START);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const hp = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const set = (k: keyof typeof START, v: string) => setP((old) => ({ ...old, [k]: v }));
  // Links like /request?kind=laptop&model=ThinkPad+T14 arrive filled in; in the shop it follows the search box.
  useEffect(() => {
    if (model) { setP((old) => ({ ...old, model, kind: guessKind(model) })); return; }
    const q = new URLSearchParams(window.location.search);
    const got = Object.fromEntries((Object.keys(START) as (keyof typeof START)[]).filter((k) => q.get(k)).map((k) => [k, q.get(k)!.slice(0, 150)]));
    if (got.kind && !OPTIONS.kind.some(([v]) => v === got.kind)) delete got.kind;
    setP((old) => ({ ...old, ...got }));
  }, [model]);
  useEffect(() => { if (state === "done") box.current?.scrollIntoView({ block: "center" }); }, [state]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setState("sending");
    let problem = "";
    try {
      const r = await fetch("/api/request", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...p, email: email.trim(), website: hp.current?.value ?? "" }),
      });
      if (!r.ok) problem = (await r.json().catch(() => ({}))).error || FAILED;
    } catch { problem = FAILED; }
    setError(problem);
    setState(problem ? "idle" : "done");
  }

  if (state === "done") {
    return (
      <div ref={box} className="rq" role="status">
        <h2>Got it. We’ll take a look.</h2>
        <p>We’re looking for: <b>{pickLine(readPicks(p))}</b>. When we have something for you, we’ll email {email} with the details and a price.</p>
      </div>
    );
  }
  const chips = (k: "kind" | "use", legend: string) => (
    <fieldset className="ch">
      <legend>{legend}</legend>
      {OPTIONS[k].map(([v, text]) => (
        <label key={v}><input type="radio" name={`${id}-${k}`} checked={p[k] === v} onChange={() => set(k, v)} /><span>{text}</span></label>
      ))}
    </fieldset>
  );
  const specs = SPECS_FOR[p.kind as keyof typeof SPECS_FOR] as Key[];
  const must = needsModel(p.kind);
  return (
    <form className="rq" onSubmit={send} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{title}</h2>
      <div className="taps">{chips("kind", "Device")}{chips("use", "What’s it for?")}</div>
      {specs.length > 0 && (
        <div className="f four">
          {specs.map((k) => (
            <label key={k}>{p.kind === "phone" ? "Storage" : LABELS[k]}
              <select value={p[k]} onChange={(e) => set(k, e.target.value)}>
                <option value="">Any</option>
                {OPTIONS[k].map(([v, text]) => <option key={v} value={v}>{text}</option>)}
              </select>
            </label>
          ))}
        </div>
      )}
      <div className="f">
        <label className="mod">{must ? "Which one?" : <>Brand or model <small>(optional)</small></>}
          <input value={p.model} required={must} maxLength={150} placeholder={p.kind === "phone" ? "e.g. iPhone 13" : p.kind === "other" ? "e.g. Sony headphones" : "e.g. ThinkPad T14"} onChange={(e) => set("model", e.target.value)} />
        </label>
        <label>Budget <small>(optional)</small>
          <input type="number" inputMode="numeric" min={10} max={20000} value={p.max} placeholder="$" onChange={(e) => set("max", e.target.value)} />
        </label>
        {p.use === "business" && (
          <label>How many? <small>(optional)</small>
            <input type="number" inputMode="numeric" min={1} max={9999} value={p.qty} placeholder="1" onChange={(e) => set("qty", e.target.value)} />
          </label>
        )}
        <label className="mail">Your email
          <input type="email" required maxLength={120} value={email} autoComplete="email" placeholder="you@email.com" onChange={(e) => setEmail(e.target.value)} />
        </label>
        <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        <DealsBox email={email} source="request" />
        <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Find it for me →"}</button>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <p className="or">Rather write to us? <a href={requestMailto(readPicks(p))}>Email us the device you want</a></p>
      <p className="alt">Free to ask. We only use your email for this request, {MAILING_ADDRESS ? "unless you tick the box for deals" : "no newsletters"}.</p>
    </form>
  );
}
