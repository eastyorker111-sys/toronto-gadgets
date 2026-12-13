# Hosting on Cloudflare (free plan)

Moved from Vercel in December 2026 so the commercial site stays at $0. Do not upgrade the
Cloudflare plan or add payment details.

- **Worker:** `toronto-gadgets` (see `wrangler.jsonc`). Built by Cloudflare Workers Builds from
  this repository's `cloudflare-hosting` branch: `npm run build`, then `npx wrangler deploy`.
- **Pages:** `next build` with `output: "export"` writes plain files to `out/`; Cloudflare serves
  them as static assets (free and unlimited). Security headers are in `public/_headers`.
- **Images:** `scripts/optimize-images.mjs` (runs before every build) writes resized WebP files to
  `public/_img/`; `image-loader.js` points `next/image` at them.
- **TG Networking API:** `/api/suppliers` runs in `worker/suppliers.ts`, using the D1 database
  `toronto-gadgets-supplier-portal` through the `DB` binding. The separate Worker
  `toronto-gadgets-supplier-portal` (CRM bridge) is unchanged.
- **Passwords:** the free plan allows ~10 ms CPU per request, so scrypt runs in the browser
  (`app/lib/password-client.ts`, same parameters as before). The server stores only
  SHA-256 of the derived key (`cscrypt:` rows). Older `scrypt:` rows still work; set
  `UPGRADE_PASSWORD_HASHES` to `"true"` once Vercel is retired to convert them on sign-in.
- **Allowed origins** for API writes: `SUPPLIER_SITE_ORIGIN` in `wrangler.jsonc` (comma-separated).

Local check: `npm run build && npx wrangler dev`.
