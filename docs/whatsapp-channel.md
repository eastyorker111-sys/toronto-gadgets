# WhatsApp channel: laptop of the day

- `/whatsapp-today` (unlinked, noindex) has the day's picture and words, from the same plan as `/laptop-of-the-day`. It waits for live Square prices, and hides the picture when the price, specs or grade changed after it was drawn.
- Words: `shop/whatsapp.mjs`. Test: `node --test test/whatsapp.test.mjs`.
- Posting is by hand: WhatsApp channels are posted to from the phone that owns them.
- To show "Follow us on WhatsApp" (footer, laptop of the day page, the follow line, business data), put the channel link in `whatsAppChannel` in `app/data/contact.ts` and deploy. That also removes the setup steps from `/whatsapp-today`.
