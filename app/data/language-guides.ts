// Worry-first repair and used-laptop pages in each language. Text lives in language-guides.json so
// scripts/build-updates.mjs, scripts/build-llms-txt.mjs and scripts/guide-media.mjs can read it too.
import data from "./language-guides.json";
import { langBySlug, type LangPage } from "./languages";

export type LangTopic = { title: string; description: string; h1: string; intro: string; worries: string[][]; how: string; steps: string[]; keywords: string[] };
export type LangGuide = {
  slug: string; date: string; know: string; end: string[]; endline: string; place: string;
  repair: LangTopic; laptop: LangTopic;
  video: { title: string; topic: string; hook: string; hook2: string; steps: string[] };
};
export const LANG_GUIDES: LangGuide[] = data;
/** URL part, the key in the JSON, and the English guide that covers the same subject. */
export const LANG_TOPICS = [
  { path: "repair", key: "repair", english: "/blog/how-to-get-a-repair-quote-toronto" },
  { path: "used-laptop", key: "laptop", english: "/blog/best-used-laptops-under-700-toronto" },
] as const;
export const langGuideBySlug = (slug: string) => LANG_GUIDES.find((g) => g.slug === slug);
export const langOf = (g: LangGuide): LangPage => {
  const l = langBySlug(g.slug);
  if (!l) throw new Error(`language-guides.json: ${g.slug} is not in languages.ts`);
  return l;
};
/** hreflang map for one subject, English included. The same map goes on every version of the page. */
export const topicAlternates = (site: string, path: string) => {
  const t = LANG_TOPICS.find((x) => x.path === path)!;
  return Object.fromEntries([["en-CA", site + t.english], ["x-default", site + t.english], ...LANG_GUIDES.map((g) => [langOf(g).code, `${site}/languages/${g.slug}/${path}`])]);
};
