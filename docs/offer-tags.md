# Offer tags on Google (free gift with a laptop)

One setting, `GIFT` in `shop/gift.mjs`, drives the line on laptop pages, the gift in the cart, the
Square order (the gift is a real line at 100% off, so its stock goes down) and Google's file
`/google-promotions.xml`. Nabil picked the phone charging cable (TG-095) on January 1, 2027. It runs January 4 to April 3, 2027.

Switch on:
1. Check the gift's real stock in Square. Fill in `GIFT` (id, sku, title, label, starts, ends) and set `on: true`.
   Start at least a day ahead: Google checks an offer before it shows, up to 72 hours.
2. `node --test test/gift.test.mjs`, build, deploy, and check a laptop page and the cart once it starts.
3. Merchant Center 5938153476: Settings > Add-ons > Promotions > Add. Then add a promotions data source
   that fetches https://torontogadgets.com/google-promotions.xml daily.

Stop: set `ends` to now and deploy, and leave `on: true` until Google has fetched the file. Then set `on: false`
and remove the promotions source. When `keep` or fewer gifts are left the file closes the offer by itself.

Google's rules (read January 2027): Canada is supported and free listings are included; the gift must be named in the
title; it must show in the cart or checkout; 183 days at most; it can't be limited to some customers.
https://support.google.com/merchants/answer/2906014 and https://support.google.com/merchants/answer/2877565
