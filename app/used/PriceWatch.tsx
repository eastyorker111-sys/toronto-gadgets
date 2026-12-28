"use client";
import { useState } from "react";

/** "Tell me when one comes in": saves the email and top price; the shop gets an email when a match lands. */
export default function PriceWatch({ family, name }: { family: string; name: string }) {
  const thing = `${/^([aeiou]|HP )/i.test(name) ? "an" : "a"} ${name}`;
  const [email, setEmail] = useState("");
  const [max, setMax] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const r = await fetch("/api/watch", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ family, email: email.trim(), max: max ? Math.round(Number(max)) : 0, website: (document.getElementById("pw-hp") as HTMLInputElement)?.value || "" }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Something went wrong. Please try again.");
      setState("done");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Something went wrong.");
      setState("error");
    }
  }
  if (state === "done") {
    return (
      <div className="us-watch done" role="status">
        <h2>You&apos;re on the list</h2>
        <p>We&apos;ll email you when {thing}{max ? ` at or under $${Number(max).toLocaleString("en-CA")}` : ""} comes in. One email per match, no newsletter.</p>
      </div>
    );
  }
  return (
    <form className="us-watch" onSubmit={submit}>
      <div>
        <h2>Price watch</h2>
        <p>Want {thing} at a certain price? Leave your email and we&apos;ll tell you when one comes in. No newsletter, one email per match.</p>
      </div>
      <div className="us-watch-fields">
        <label><span>Email</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" /></label>
        <label><span>Max price (optional)</span><input type="number" inputMode="numeric" min={50} max={20000} value={max} onChange={(e) => setMax(e.target.value)} placeholder="$" /></label>
        <input id="pw-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="us-hp" />
        <button className="mbtn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Saving…" : "Alert me"}</button>
      </div>
      {state === "error" && <p className="us-err" role="alert">{msg}</p>}
    </form>
  );
}
