# Email code before payment

In the cart, "Checkout securely with Square" emails the buyer a 6-digit code. Once it is entered they go on to Square. No accounts, no passwords, nothing kept after a day.

- What it proves: the buyer can open that inbox. It does not check the card (Square does) or the phone number.
- It never blocks a sale. If a code can't be sent, checkout goes straight to Square. "Continue without it" appears after 30 seconds, a wrong code or a new code.
- Each order carries `tg_email_check` (yes or no), decided by the Worker, and the "New order" email tells the owner.
- Code: `worker/email-code.ts`, `app/cart/CodeCheck.tsx`. Test: `node --test test/email-code.test.mjs`.
- Limits: 10 minutes, 5 tries, 5 codes an hour per email, 10 per connection, 60 a day. The business Gmail allows 100 emails a day, shared with tracking emails; the script keeps 30 back.

## Switching it on

1. Add `CheckoutCode.gs` to the business Gmail's Apps Script project and run `setupCheckoutCode` once.
2. Deploy > New deployment > Web app, run as the business account, access "Anyone".
3. Add the Worker secrets `CODE_MAIL_URL` (the /exec address) and `CODE_MAIL_KEY` (the key from step 1).

Off switch: remove either secret. Checkout then works as it did before.
