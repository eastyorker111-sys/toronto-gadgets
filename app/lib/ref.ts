// Remembers, in this browser only, which tagged link (?ref=<code>) a shopper came through. Just the code, for 30 days.
// @ts-ignore plain JS module shared with the Worker
import { normRef, REF_DAYS } from "../../shop/refs.mjs";
const KEY = "tg-ref-v1";
/** name and benefit come only with group links (worker/groups.ts). */
export type Ref = { code: string; kind: string; name?: string; benefit?: string; at: number };
/** Fired when the kept link changes, so the welcome strip and the cart stay in step. */
export const REF_EVENT = "tg-ref";
const changed = () => window.dispatchEvent(new Event(REF_EVENT));
export function getRef(): Ref | null {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) || "null");
    if (r?.code && Date.now() - r.at < REF_DAYS * 86400_000) return r;
    if (r) localStorage.removeItem(KEY);
  } catch {}
  return null;
}
export function dropRef() { try { localStorage.removeItem(KEY); } catch {} changed(); }
/** The kept link, with a group's name and benefit as they are now. A group link that was switched off is forgotten. */
export async function freshRef(): Promise<Ref | null> {
  const r = getRef();
  if (r?.kind !== "group") return r;
  try {
    const d = await (await fetch(`/api/ref/check?code=${r.code}`, { cache: "no-store" })).json();
    if (d.ok === false) { localStorage.removeItem(KEY); return null; }
    return d.ok ? { ...r, kind: d.kind, name: d.name, benefit: d.benefit } : r;
  } catch { return r; }
}
/** Keeps the code in the address if it belongs to a live link. Other sites' ?ref= tags are ignored. */
export async function captureRef() {
  const code = normRef(new URLSearchParams(window.location.search).get("ref"));
  if (!code) return;
  try {
    const d = await (await fetch(`/api/ref/check?code=${code}`, { cache: "no-store" })).json();
    if (d.ok) { localStorage.setItem(KEY, JSON.stringify({ code: d.code, kind: d.kind, name: d.name, at: Date.now() })); changed(); }
  } catch {}
}
