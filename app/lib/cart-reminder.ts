"use client";
// "Email me my cart if I don't finish" (worker/cart-reminders.ts). The browser keeps only a random
// token for the reminder, so later cart changes update the same one.
import { useEffect, useRef, useState } from "react";
import { addToCart, type CartLine } from "./cart";
import type { ShopItem } from "./shop";
import { cartLineFor } from "../shop/ProductCard";
const KEY = "tg-cart-reminder";
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
export const reminderToken = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };
export const forgetReminder = () => { try { localStorage.removeItem(KEY); } catch {} };

export function useCartReminder(lines: CartLine[], email: string) {
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const loaded = useRef(false);
  // Newest request wins, and requests go one at a time so two can't create two reminders.
  const queue = useRef<Promise<void>>(Promise.resolve());
  const latest = useRef(0);
  useEffect(() => { loaded.current = true; if (reminderToken()) setOn(true); }, []);
  const cart = JSON.stringify(lines.map((l) => ({ variationId: l.variationId, quantity: l.quantity })));
  const address = EMAIL.test(email.trim()) ? email.trim() : "";
  useEffect(() => {
    if (!loaded.current) return;
    if (!reminderToken() && !(on && address)) return;
    const mine = ++latest.current;
    const timer = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        if (mine !== latest.current) return;
        const token = reminderToken();
        if (!token && !(on && address)) return;
        try {
          const r = await fetch("/api/shop/cart-reminder", { method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, body: JSON.stringify({ on, token, email: address, lines: JSON.parse(cart) }) });
          const d = await r.json().catch(() => ({}));
          if (!r.ok) { setFailed(on); return; }
          setFailed(false);
          if (d.on && d.token) { try { localStorage.setItem(KEY, d.token); } catch {} }
          else { forgetReminder(); if (mine === latest.current) setOn(false); }
        } catch { setFailed(on); }
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [on, address, cart]);
  return { on, setOn, failed };
}

/** Opened from the reminder email (/cart/?saved=…): puts the saved items back in the cart. */
export function useSavedCart(items: ShopItem[], live: boolean) {
  const [saved, setSaved] = useState<string | null>(null);
  useEffect(() => setSaved(new URLSearchParams(location.search).get("saved")), []);
  useEffect(() => {
    if (!saved || !live) return;
    let current = true;
    fetch(`/api/shop/saved-cart?t=${encodeURIComponent(saved)}`, { cache: "no-store" }).then((r) => r.json()).then((d) => {
      if (!current) return;
      const have = new Set<string>(JSON.parse(localStorage.getItem("tg-cart-v1") || "[]").map((l: CartLine) => l.variationId));
      for (const l of d.lines || []) {
        const i = items.find((x) => x.variationId === l.variationId);
        if (i && i.stock > 0 && !have.has(i.variationId)) addToCart(cartLineFor(i), Math.min(l.quantity, i.stock));
      }
      history.replaceState(null, "", location.pathname);
    }).catch(() => {}).finally(() => { if (current) setSaved(null); });
    return () => { current = false; };
  }, [saved, live, items]);
  // If live stock never loads, stop waiting and show the cart as it is.
  useEffect(() => { if (!saved) return; const t = setTimeout(() => setSaved(null), 8000); return () => clearTimeout(t); }, [saved]);
  return !!saved;
}
