import data from "../data/updates.json";
import { newestFirst } from "./updates.mjs";

export type Update = {
  slug: string; date: string; updated?: string; title: string; seoTitle: string; description: string;
  image: string; alt: string; text: string[]; link: { label: string; href: string };
};
export const updates = newestFirst(data as Update[]) as Update[];
export const longDate = (d: string) => new Date(d).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
