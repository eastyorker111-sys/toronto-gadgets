// The one reminder email for a cart someone asked us to send (worker/cart-reminders.ts).
// Wording rules: friendly, no urgency, never "refurbished". Canada's anti-spam law (CASL) needs the
// sender's name, a mailing address, a way to reach us and a working unsubscribe link in every one.
import { conditionBadge } from './normalize.mjs';

const SITE = 'https://torontogadgets.com';
export const MAILING_ADDRESS = '75 Thorncliffe Park Drive, East York, ON M4H 1L4';
export const CONSENT_LABEL = 'Email me my cart if I don’t finish';
export const CONSENT_TEXT = `One reminder, nothing else. From Toronto Gadgets, ${MAILING_ADDRESS}, info@torontogadgets.com. You can unsubscribe any time.`;

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (cents) => '$' + (cents / 100).toLocaleString('en-CA', { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 });
const picture = (item) => { const src = item.float || item.image; return src ? (src.startsWith('/') ? SITE + src : src) : ''; };

export const cartLink = (token) => `${SITE}/cart/?saved=${token}`;
export const unsubscribeLink = (token) => `${SITE}/api/shop/unsubscribe?t=${token}`;

/** Saved lines that can still be bought, with today's name, price and stock. lines: [{ v: variation id, q: quantity }] */
export function buyable(lines, items) {
  const byId = new Map(items.map((i) => [i.variationId, i]));
  return lines.flatMap(({ v, q }) => {
    const item = byId.get(v);
    return item && item.stock > 0 ? [{ item, quantity: Math.min(q, item.stock) }] : [];
  });
}

/** rows: result of buyable(). Returns { subject, text, html }. */
export function cartEmail(rows, token) {
  const open = cartLink(token), stop = unsubscribeLink(token);
  const intro = 'You asked us to email you your cart if you didn’t finish, so here it is.';
  const help = 'Not sure it’s the right one? Just reply and tell us what you need it for. We’re happy to help you compare, even if the answer is something else.';
  const facts = 'Everything comes with our own 15-day warranty. Pick up for free in Toronto, or we ship across Canada by Canada Post with tracking.';
  const stock = 'We don’t set items aside, so your cart will show what’s in stock when you open it.';
  const why = `You’re getting this one email because you ticked “${CONSENT_LABEL}” in your cart at torontogadgets.com.`;
  const contact = `Toronto Gadgets, ${MAILING_ADDRESS} · info@torontogadgets.com · +1 (437) 237-6895`;
  const label = (r) => `${r.quantity > 1 ? `${r.quantity} × ` : ''}${r.item.name}`;
  const p = (s, style = '') => `<p style="margin:0 0 16px;${style}">${esc(s)}</p>`;
  const line = (r) => {
    const img = picture(r.item), href = open;
    return `<tr>${img ? `<td width="120" style="padding:14px 0 14px 16px"><a href="${esc(href)}"><img src="${esc(img)}" width="104" alt="" style="display:block;width:104px;height:auto;border:0"></a></td>` : ''}` +
      `<td${img ? '' : ' colspan="2"'} style="padding:14px 16px"><div style="font-weight:bold">${esc(label(r))}</div>` +
      `<div style="font-size:14px;color:#4f605c">${esc(conditionBadge(r.item.condition))}</div>` +
      `<div style="font-size:18px;font-weight:bold;margin-top:4px">${money(r.item.price * r.quantity)}</div></td></tr>`;
  };
  return {
    subject: 'Your Toronto Gadgets cart',
    text: ['Hi,', intro, rows.map((r) => `${label(r)} (${conditionBadge(r.item.condition)}): ${money(r.item.price * r.quantity)}`).join('\n') + '\nPrices are before tax and shipping.',
      `Open your cart: ${open}`, stock, help, facts, '--', why, `Unsubscribe: ${stop}`, contact].join('\n\n'),
    html: '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>' +
      '<body style="margin:0;background:#f4f1e8"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f1e8"><tr><td align="center" style="padding:16px 12px">' +
      '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;font:16px/1.6 Arial,sans-serif;color:#293b3b">' +
      '<tr><td style="padding:28px 24px 8px;overflow-wrap:anywhere"><h1 style="font:normal 28px/1.25 Georgia,serif;margin:0 0 20px;color:#293b3b">Here’s your cart</h1>' +
      p('Hi,') + p(intro) +
      `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f4f1e8;margin:0 0 8px">${rows.map(line).join('')}` +
      `<tr><td colspan="2" style="padding:4px 16px 20px"><a href="${esc(open)}" style="display:inline-block;background:#293b3b;color:#ffffff;padding:12px 22px;text-decoration:none;font-weight:bold">Open my cart</a></td></tr></table>` +
      p(`Prices are before tax and shipping. ${stock}`, 'font-size:14px;color:#4f605c') + p(help) + p(facts) + '</td></tr>' +
      `<tr><td><a href="${SITE}"><img src="${SITE}/media/tg-email-signature-2026-12.png" width="600" alt="Toronto Gadgets. Tech for Home &amp; Business. torontogadgets.com. +1 (437) 237-6895" style="display:block;width:100%;max-width:600px;height:auto;border:0"></a></td></tr>` +
      `<tr><td style="padding:16px 24px 24px;font-size:13px;line-height:1.5;color:#4f605c">${esc(why)} <a href="${esc(stop)}" style="color:#293b3b;font-weight:bold">Unsubscribe</a><br>${esc(contact)}</td></tr>` +
      '</table></td></tr></table></body></html>',
  };
}
