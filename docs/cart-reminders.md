# Cart reminder email

A shopper who ticks "Email me my cart if I don't finish" in the cart gets one email if they leave without paying. $0: no ads, no paid plan.

- **Who:** only people who ticked the box (never pre-ticked). The CRTC says an abandoned cart alone is not consent (https://crtc.gc.ca/eng/com500/faq500.htm), so do not email anyone else and do not pre-tick it.
- **When:** 3 hours after the last cart change, between 9 AM and 8 PM Toronto, never after 3 days. One per cart, at most one a week per address.
- **Never sent** if they paid (matched by cart token or email on Square's paid orders) or everything in the cart is sold out. Sold-out items are left out.
- **Code:** `worker/cart-reminders.ts` (who is due, unsubscribe, saved cart), `shop/cart-email.mjs` (wording), `app/lib/cart-reminder.ts` (cart page), `scripts/gmail/CartReminders.gs` (sends from the business Gmail, because the free Worker plan can't email customers; Gmail allows scripts 100 emails a day).
- **Tables** in D1: `cart_reminders`, `cart_reminder_optouts` (hashes, permanent), `site_keys`.
- **The law needs** a valid mailing address in the tick-box note and in every email (`MAILING_ADDRESS`). If it changes, change it there.

## Turning it on
1. Paste `CartReminders.gs` as a new file in the business account's Apps Script project and run `setupCartReminders`.
2. Put the logged fingerprint in D1: `INSERT INTO site_keys (name, sha256) VALUES ('cart-mailer', '<fingerprint>')`. Until then the website refuses to collect addresses.
3. Publish the site, then run `startCartReminders`.

Off: run `stopCartReminders`, and delete the `cart-mailer` row so the box stops collecting.

Try it live: tick the box with your own address, set that row's `updated_at` 4 hours back in D1, then run `testCartReminder` in the script.

Tests: `node --test test/cart-reminders.test.mjs`.
