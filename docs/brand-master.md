# Toronto Gadgets — brand master (one look on every platform)
Updated 20 December 2026. Nabil approved the "one look everywhere" design (mockups: https://claude.ai/artifact/9ofYtpKXV8JgFUvuGwuq7v) and asked that every platform matches it. This file replaces the October 2026 colour review. Older design files were moved to the Archive folder; do not use them.

## Logo
- Symbol and serif wordmark: `public/brand/tg-symbol.png`, `public/brand/tg-wordmark.png` (unchanged artwork). Never retype the wordmark as the logo.
- On champagne the wordmark is shown dark (the site darkens it with a CSS filter; brand-kit exports are pre-darkened).

## Colours
| Role | Hex |
| --- | --- |
| Page / champagne | #ECD8A8 |
| Card / light champagne | #F3E6C4 |
| Cream (inputs, chips) | #F8EFD9 |
| Ink / teal (text, buttons) | #293B3B |
| Deep teal (footer, dark bands) | #1C2929 |
| Muted text | #4F605C |
| Grade Excellent / in stock | #2F6B48 |
| Grade Good | #7A6A2F |
| Grade Fair | #8A5A3A |

## Type
- Headlines: Fraunces 600 (italic 500 for the second line, e.g. "for less."). Body and UI: IBM Plex Sans.
- Scale (web): h1 38–62px, h2 28–40px, h3 20–24px, body 16px/1.55, small 13.5px, labels 12.5px caps with 0.1em spacing. Keep headlines moderate (Nabil: not "in your face").
- Spacing on an 8px grid; sections 48–96px apart; content width 1300px.
- Menu labels never wrap (one line each).

## Pictures
- Products float: cut-out photos (transparent background) with a soft shadow, never a white or grey box. Cut-outs: `public/tg-float/<SKU>.webp` (list in `shop/sku-floats.mjs`), hero/department cut-outs in `public/tg-cut/`.
- Grade chips: "Tested · Excellent / Good / Fair", "New", "Open box". Never "Refurbished", "Pre-owned", "Like new".

## Shapes
- Buttons and chips: fully rounded (999px). Cards: 18–34px radius. Lines: 1.5px teal.

## Channels (same look)
- Website: this repo (`app/tg-look.css`, `app/shop/shop.css`, `app/magazine.css`).
- Instagram/Facebook post 1080×1080, story 1080×1920, Marketplace/Kijiji first photo 1200×1200, Google cover 1024×576, Facebook cover 1640×720: templates and exports in the Brand Kit folder (`Brand Kit/` in project files).
- Never mention Tech Xperts or 1616 Gerrard. Independent reseller wording stays.


## Every ad shows the name and website
Every ad, post, listing photo and cover on every platform shows the TG symbol with "Toronto Gadgets" and torontogadgets.com (Nabil, 2026-12-20). Listing text ends with: "TG Toronto Gadgets · More tested laptops and accessories: torontogadgets.com". Templates: /mnt/project-files/brand-kit-2026-12/.
