"use client";
// Optional sign-up under an email field (worker/deals.ts). Starts unticked; saved once it is ticked and
// the email is complete, and removed again if it is unticked.
import { useEffect, useId, useRef, useState } from "react";
// @ts-ignore plain JS module shared with the Worker
import { DEALS_LABEL, MAILING_ADDRESS, dealsNote } from "../../shop/deals.mjs";
import "./deals.css";
export default function DealsBox({ email, source }: { email: string; source: "cart" | "request" }) {
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const token = useRef("");
  // One request at a time, so quick changes can't leave two sign-ups behind.
  const queue = useRef<Promise<void>>(Promise.resolve());
  const latest = useRef(0);
  const id = useId();
  const address = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim()) ? email.trim() : "";
  useEffect(() => {
    const mine = ++latest.current;
    const timer = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        const want = on && !!address;
        if (mine !== latest.current || (!want && !token.current)) return;
        try {
          const r = await fetch("/api/deals", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ on: want, email: address, source, token: token.current }) });
          const d = await r.json().catch(() => ({}));
          if (r.ok) token.current = d.token || "";
          setFailed(!r.ok);
        } catch { setFailed(true); }
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [on, address, source]);
  if (!MAILING_ADDRESS) return null;
  return (
    <div className="deals">
      <label><input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} aria-describedby={id} /><span>{DEALS_LABEL}</span></label>
      <small id={id}>{dealsNote()}</small>
      {failed && <small role="status">That didn’t save. Everything else on this page still works.</small>}
    </div>
  );
}
