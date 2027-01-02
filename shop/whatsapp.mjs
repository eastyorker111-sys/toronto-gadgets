// Words for the WhatsApp channel post, from the same laptop of the day as every other channel.
// WhatsApp shows *text* as bold. Followers can't reply inside a channel, so the post carries our chat link.
import { SITE, story } from "./daily.mjs";

export const CHAT = "https://wa.me/14372376895";
/** The website shows its "Follow us on WhatsApp" links only for a real channel address. */
export const isChannelLink = (url) => /^https:\/\/(www\.)?whatsapp\.com\/channel\/[A-Za-z0-9]{10,}$/.test(url || "");
export const CHANNEL_NAME = "Toronto Gadgets";
export const CHANNEL_ABOUT = "One laptop a day, picked and checked by us in Toronto. Real condition, real price, 15-day warranty. Free pickup in Toronto, or tracked shipping across Canada. Questions? Call or WhatsApp (437) 237-6895. torontogadgets.com";

export function channelPost(item) {
  const t = story(item);
  const lines = [
    `*${t.hook} ${t.hook2}*`,
    `Today's laptop: *${item.name}*\n${t.facts.join(", ")}\n${t.grade}\n*${t.price}* plus tax`,
    t.why,
    "We check every device ourselves. 15-day warranty, free pickup in Toronto or tracked shipping across Canada.",
    item.photoNote && "The picture shows a similar one. Ask us for photos of this exact laptop.",
    `See it: ${SITE}/shop/${item.slug}\nAsk us anything: ${CHAT}`,
  ];
  return lines.filter(Boolean).join("\n\n");
}
