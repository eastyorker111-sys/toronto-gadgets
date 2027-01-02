// Which address is the same page in each language, for Google (hreflang). Every version must list all the
// others, so all of them take it from here.
// @ts-ignore plain JS module shared with the build scripts
import { SCRIPTS, ZH_CODE } from "../../shop/chinese.mjs";
const all = (en: string, fr: string, zh: string): Record<string, string> => ({
  "en-CA": en, "fr-CA": fr, ...Object.fromEntries((SCRIPTS as ("hans" | "hant")[]).map((s) => [ZH_CODE[s], `/zh/${s}/${zh}`])), "x-default": en,
});
export const laptopLangs = (slug: string) => all(`/shop/${slug}`, `/fr/ordinateurs/${slug}`, `laptops/${slug}`);
export const shopLangs = all("/shop", "/fr/ordinateurs", "laptops");
export const warrantyLangs = all("/returns", "/fr/garantie", "warranty");
export const termsLangs = all("/terms", "/fr/conditions", "terms");
