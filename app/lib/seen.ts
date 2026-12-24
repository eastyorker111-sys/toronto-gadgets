"use client";
// Products looked at lately, kept only in this browser (no account), for "You were looking at" on the home page.
const KEY = "tg-seen-v1";
export const MAX_SEEN = 8;
export function readSeen(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((x) => typeof x === "string").slice(0, MAX_SEEN) : [];
  } catch { return []; }
}
export function rememberSeen(slug: string) {
  try { localStorage.setItem(KEY, JSON.stringify([slug, ...readSeen().filter((s) => s !== slug)].slice(0, MAX_SEEN))); } catch {}
}
