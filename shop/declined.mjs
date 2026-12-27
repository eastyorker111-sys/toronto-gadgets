// What the owner is told when a shopper's card is refused. Used by worker/declined.ts and its test.
import { prettyPhone } from "./customer.mjs";

const WAIT = 10 * 60_000; // give the shopper time to try again before we write
const money = (m) => `$${(Number(m?.amount || 0) / 100).toFixed(2)}`;
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Refused payments old enough to report, one per order. */
export function refused(payments, now = Date.now()) {
  const seen = new Set();
  return (payments || []).filter((p) => {
    if (p?.status !== "FAILED" || !p.order_id || seen.has(p.order_id)) return false;
    if (now - Date.parse(p.created_at) < WAIT) return false;
    seen.add(p.order_id);
    return true;
  });
}

export function refusedMessage(order, payment, d) {
  const total = money(order.total_money || payment.amount_money);
  const rows = [
    ["Name", d.name || "Not given"],
    ["Phone", d.phone ? prettyPhone(d.phone) : "Not given"],
    ["Email", d.email || "Not given"],
    ["Wanted", (order.line_items || []).map((l) => `${l.quantity} x ${l.name}`).join(", ") || "Not given"],
    ["Total", total],
    ["How", d.method || "Not given"],
    ["Tried", new Date(payment.created_at).toLocaleString("en-CA", { timeZone: "America/Toronto", dateStyle: "medium", timeStyle: "short" })],
  ];
  const next = "No money came in. You can offer help: e-transfer, or pay at pickup. Send nothing until you are paid. A refused card can also be a stolen one.";
  return {
    subject: `Card refused: ${total}${d.name ? `, ${d.name}` : ""}`,
    text: [...rows.map(([k, v]) => `${k}: ${v}`), "", next].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1d2b26;max-width:560px"><h2 style="margin:0 0 12px">A card was refused on the website</h2><table style="border-collapse:collapse;width:100%">${rows.map(([k, v]) => `<tr><td style="padding:6px 10px 6px 0;color:#5b6b64;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;font-weight:600">${esc(v)}</td></tr>`).join("")}</table><p style="margin-top:20px;padding:10px 12px;background:#eef3ef;border-radius:6px">${esc(next)}</p></div>`,
  };
}
