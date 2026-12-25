# Email code before payment

In the cart, "Checkout securely with Square" emails the buyer a 6-digit code. Once it is entered they go on to Square. No accounts, no passwords, nothing kept after a day.

- What it proves: the buyer can open that inbox. It does not check the card (Square does) or the phone number.
- It never blocks a sale. If a code can't be sent, checkout goes straight to Square. "Continue without it" appears after 30 seconds, a wrong code or a new code.
- Each order carries `tg_email_check` (yes or no), decided by the Worker, and the "New order" email tells the owner.
- Code: `worker/email-code.ts`, `app/cart/CodeCheck.tsx`. Test: `node --test test/email-code.test.mjs`.
- Limits: 10 minutes, 5 tries, 5 codes an hour per email, 10 per connection, 60 a day. The business Gmail allows 100 emails a day, shared with tracking emails; the script keeps 30 back.

## How it is connected

`CheckoutCode.gs` in the business Gmail's Apps Script project is deployed as a web app (run as the business account, access "Anyone"). Its address is `CODE_MAIL_URL` in `wrangler.jsonc`. There is no shared key: before it emails anyone, the script asks `/api/email-code/issued` whether the website really issued that email and code, and the website says yes only once.

Off switch: set `CODE_MAIL_URL` to an empty string and publish. Checkout then works as it did before.
