import type { Metadata } from "next";
import "../shop/shop.css";
import "../magazine.css";
import "../home/home.css";
import "./today.css";
import Today from "./Today";
// @ts-ignore plain JS module shared with the scripts
import { torontoDay } from "../../shop/daily.mjs";

const url = "https://torontogadgets.com/laptop-of-the-day";
const description = "One laptop a day, picked and checked by us in Toronto. See today's price, specs and a short video. 15-day warranty, free pickup or shipping across Canada.";
export const metadata: Metadata = {
  title: { absolute: "Laptop of the Day in Toronto | Toronto Gadgets" },
  description,
  alternates: { canonical: url, types: { "application/rss+xml": "https://torontogadgets.com/updates.xml" } },
  openGraph: { type: "website", siteName: "Toronto Gadgets", locale: "en_CA", url, title: "Laptop of the day", description, images: [{ url: "https://torontogadgets.com/opengraph-image", width: 1200, height: 630, alt: "Toronto Gadgets" }] },
};
export default function LaptopOfTheDay() {
  return <div className="mag hm"><Today builtOn={torontoDay()} /></div>;
}
