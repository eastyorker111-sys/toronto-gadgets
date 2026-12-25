"use client";
// The code step between the cart and Square (worker/email-code.ts).
import { useEffect, useRef, useState } from "react";
import Icon from "../components/Icon";
import "./code-check.css";

const FAILED = { error: "Couldn’t connect. Check your internet and try again." };
export async function codeCall(path: "" | "/check", body: object): Promise<{ ok: boolean; data: any }> {
  try {
    const r = await fetch(`/api/email-code${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
    return { ok: r.ok, data: await r.json().catch(() => FAILED) };
  } catch { return { ok: false, data: FAILED }; }
}

const SKIP_AFTER = 30_000;
export default function CodeCheck({ email, phone, firstId, done, skip, close }: { email: string; phone: string; firstId: string; done: (id: string) => void; skip: () => void; close: (toEmail: boolean) => void }) {
  const [id, setId] = useState(firstId);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [late, setLate] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => { dialog.current?.showModal(); const t = setTimeout(() => setLate(true), SKIP_AFTER); return () => clearTimeout(t); }, []);
  useEffect(() => { if (!busy) box.current?.focus(); }, [busy]);
  async function check(value: string) {
    if (busy) return;
    setBusy(true); setError(""); setNote("");
    const { ok, data } = await codeCall("/check", { id, code: value });
    if (ok) return done(id);
    setBusy(false); setError(data.error); setCode(""); setLate(true);
  }
  async function again() {
    setBusy(true); setError(""); setNote("");
    const { ok, data } = await codeCall("", { email, phone });
    setBusy(false); setLate(true);
    if (!ok) return setError(data.error);
    setId(data.id); setCode(""); setNote("We sent a new code. Use the newest email.");
  }
  return (
    <dialog ref={dialog} className="cc" aria-labelledby="cc-h" onCancel={(e) => { e.preventDefault(); close(false); }}>
      <form onSubmit={(e) => { e.preventDefault(); check(code); }}>
        <button type="button" className="x" aria-label="Back to the cart" onClick={() => close(false)}>×</button>
        <h2 id="cc-h">Check your email</h2>
        <p>A code has been sent to <b>{email}</b>.</p>
        <p className="spam"><Icon name="mail" size={20} /><span>Please check your spam folder as well.</span></p>
        <label htmlFor="cc-code">Enter the 6-digit code</label>
        <input id="cc-code" ref={box} inputMode="numeric" autoComplete="one-time-code" required value={code} disabled={busy} aria-describedby={error ? "cc-e" : undefined}
          onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 6); setCode(v); if (v.length === 6) check(v); }} />
        {error && <p className="err" id="cc-e" role="alert">{error}</p>}
        {note && <p className="err" role="status">{note}</p>}
        <button className="go" disabled={busy}>{busy ? "One moment…" : "Continue to payment"}</button>
        <div className="more">
          <button type="button" disabled={busy} onClick={again}>Send a new code</button>
          <button type="button" disabled={busy} onClick={() => close(true)}>Change email</button>
        </div>
        {late && <p className="late">Code still not there? You can <button type="button" disabled={busy} onClick={skip}>continue without it</button>.</p>}
      </form>
    </dialog>
  );
}
