// "Follow us on WhatsApp". Shows nothing until the channel's link is in app/data/contact.ts.
import { contactLinks } from "../data/contact";
// @ts-ignore plain JS module
import { isChannelLink } from "../../shop/whatsapp.mjs";

export const hasChannel: boolean = isChannelLink(contactLinks.whatsAppChannel);
export default function WhatsAppFollow() {
  if (!hasChannel) return null;
  return <p>Want to see each day&apos;s laptop on your phone? <a href={contactLinks.whatsAppChannel} target="_blank" rel="noopener noreferrer">Follow us on WhatsApp</a>. Your number stays private.</p>;
}
