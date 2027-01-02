// "Your first laptop in Canada": a guide for newcomers in English and every language in app/data/languages.ts.
// Text lives in app/data/first-laptop.json. Adding a language: one line there with the same fields
// and a line in public/sitemap.xml (test/first-laptop.test.mjs checks both); pages, llms.txt and language links follow.
// It gives general help first, useful wherever someone buys, because newcomer agencies share it.
import list from "../data/first-laptop.json";
import { langBySlug } from "../data/languages";

export const SITE = "https://torontogadgets.com";
export type FirstLaptop = {
  slug: string; title: string; description: string; h1: string; intro: string; qa: string[][];
  checkH: string; checks: string[]; wordsH: string; words: string[]; us: string;
};
export const PAGES = list as FirstLaptop[];
export const DATE = "2027-01-02";
/** The English terms stay in English on every page: they are what the shop sign says. Same order as `words`. */
export const TERMS = ["Tested & used", "Open box", "Warranty", "Return policy", "Receipt"];
/** Pages opened on 2027-01-02 for the facts on tax, returns and free help. */
export const SOURCES: [string, string][] = [
  ["Ontario: returns and warranties", "https://www.ontario.ca/page/returns-exchanges-and-warranties-ontario"],
  ["Canada Revenue Agency: sales tax rates", "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/charge-collect-which-rate/calculator.html"],
  ["City of Toronto: free newcomer help desks", "https://www.toronto.ca/community-people/moving-to-toronto/after-you-arrive-checklist/newcomer-services-kiosks/"],
  ["Toronto Public Library: free services for newcomers", "https://tpl.ca/using-the-library/new-to-canada/information-for-newcomers/english/"],
];
export const hrefOf = (slug: string) => slug === "english" ? "/first-laptop-canada" : `/first-laptop-canada/${slug}`;
/** Code, name and direction; English is not in languages.ts. */
export const langFor = (slug: string) => slug === "english" ? { code: "en-CA", name: "English", dir: "ltr" as const } : langBySlug(slug)!;
export const alternates = Object.fromEntries([...PAGES.map((p) => [langFor(p.slug).code, SITE + hrefOf(p.slug)]), ["x-default", `${SITE}/first-laptop-canada`]]);
