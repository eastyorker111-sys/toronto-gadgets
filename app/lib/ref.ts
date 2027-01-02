// Remembers, in this browser only, which tagged link (?ref=<code>) a shopper came through. Just the code, for 30 days.
// @ts-ignore plain JS module shared with the Worker
import { normRef, REF_DAYS } from "../../shop/refs.mjs";
const KEY = "tg-ref-v1";
export type Ref = { code: string; kind: string; at: number };
export function getRef(): Ref | null {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) || "null");
    if (r?.code && Date.now() - r.at < REF_DAYS * 86400_000) return r;
    if (r) localStorage.removeItem(KEY);
  } catch {}
  return null;
}
export function dropRef() { try { localStorage.removeItem(KEY); } catch {} }
/** Keeps the code in the address if it belongs to a live link. Other sites' ?ref= tags are ignored. */
export async function captureRef() {
  const code = normRef(new URLSearchParams(window.location.search).get("ref"));
  if (!code) return;
  try {
    const d = await (await fetch(`/api/ref/check?code=${code}`, { cache: "no-store" })).json();
    if (d.ok) localStorage.setItem(KEY, JSON.stringify({ code: d.code, kind: d.kind, at: Date.now() }));
  } catch {}
}
