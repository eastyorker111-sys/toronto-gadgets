import Link from "next/link";
import BusinessPage, { businessMetadata, type BusinessCopy } from "../components/BusinessPage";
import { areaServed } from "../data/service-areas";

// The monthly price and the exact cover are the owner's to set. Until then every plan is written per office:
// no price, no visit schedule and no response times on this page.
const copy: BusinessCopy = {
  path: "/office-computer-care",
  crumb: "Office computer care",
  title: "Monthly Computer Care for Small Offices in Toronto | Toronto Gadgets",
  shareTitle: "Monthly computer care for small offices",
  description: "Small office in Toronto or the GTA? Get a monthly care plan for your laptops and desktops: hardware checks, repairs, upgrades and new computers set up. Tell us about your office.",
  h1: <>Your office computers, <em className="it">looked after every month.</em></>,
  dek: "One laptop stops, and someone can't work. If you don't have an IT person, that's a real worry. Tell us about your office and we'll send you a plan to keep your computers working.",
  cta: "Tell us about your office",
  second: { href: "/quote", label: "Need laptops? Get a quote" },
  art: [{ src: "/tg-cut/lat.webp", width: 720, height: 468 }, { src: "/tg-cut/hub.webp", width: 720, height: 683 }],
  say: ["Maria's laptop won't start.", "Send it over. We'll look."],
  form: {
    topic: "Monthly office care",
    heading: "Tell us about your office.",
    picks: [
      { label: "How many computers?", options: ["1 to 5", "6 to 10", "11 to 25", "More than 25"] },
      { label: "What do you use?", options: ["Windows laptops", "Desktops", "Macs", "Tablets"], many: true },
      { label: "What do you need?", options: ["Regular checks", "Repairs", "New computers set up", "More memory or storage", "Replacement laptops"], many: true },
    ],
    askLabel: "What gives you trouble now? (optional)",
    askHint: "We're an accounting office with 8 laptops. Two are very slow and one has a bad battery.",
    org: "Your name or company",
    done: "We'll read about your office and write a plan for it.",
  },
  hello: "Hi Toronto Gadgets, I'd like monthly care for our office computers. We have this many: ",
  mailSubject: "Monthly office care",
  mailHint: "Attach your computer list if you have one",
  place: "We visit offices in Toronto and the GTA",
  steps: [
    ["Tell us what you have", "How many computers, what kind, and what bothers you about them. A rough idea is enough."],
    ["Get your plan in writing", "What's covered each month, what costs extra, and the price. Read it, change it, or say no."],
    ["We check every computer", "So we both know what shape each one is in from the start."],
    ["Something breaks? Call us", "You already know who to call. We repair it, and we can pick it up or come to you."],
  ],
  faq: [
    ["How much is it a month?", "It depends on how many computers you have, how old they are and what you want covered. We write the price in your plan, so you know it before you say yes."],
    ["Do we have to buy our laptops from you?", "No. Tell us what you have now. If you do need new ones, we can supply them and add them to the plan."],
    ["Are parts included?", "Your plan says which repairs are covered and which parts cost extra. For anything outside the plan, you get a price before we start."],
    ["How fast do you come?", "Tell us what your office needs and we'll write down what we can do. We'd rather agree on something real than put a big promise on a website."],
    ["Do you do Wi-Fi, internet or email support?", "No. We look after the computers themselves: the hardware, the setup and the upgrades. If you have an IT company for the rest, we can work next to them."],
    ["Do you work on our computers from a distance?", "No, we don't need remote access to your computers. We work on them in person."],
    ["Will our files be safe?", "Keep a backup, always. Before a repair we ask about your files, and if a drive has to be replaced or erased we ask you first."],
    ["We only have three computers. Is that too small?", "Not at all. Tell us about them. If a monthly plan doesn't make sense for you, we'll say so and just fix things when they break."],
    ["What about old computers we don't use?", "We can make you an offer for them. We pick them up, wipe every drive and give you a certificate."],
  ],
  service: { name: "Monthly computer care for small offices", type: "Office computer maintenance and repair", audience: "Small offices", areaServed },
  doors: [
    { href: "/quote", h: "New person starting?", p: "Pick a laptop from our stock and get a written quote.", cta: "Get a quote now", art: { src: "/tg-float/TG-034.webp", width: 720, height: 720 } },
    { href: "/sell-laptops-toronto", h: "Old ones in a cupboard?", p: "We buy them, pick them up and wipe the drives.", cta: "Send your list", art: { src: "/tg-cut/p53.webp", width: 592, height: 458 } },
  ],
};

export const metadata = businessMetadata(copy);

export default function OfficeCarePage() {
  return (
    <BusinessPage copy={copy}>
      <section className="shell bp-split" aria-label="What a plan can cover">
        <div>
          <h2>What we can put in your plan</h2>
          <ul>
            <li><b>Hardware checks</b>Battery, drive, memory, screen, ports and cooling.</li>
            <li><b>Repairs</b>Screens, keyboards, batteries, charging, and computers that won&apos;t start.</li>
            <li><b>Upgrades</b>More memory or a bigger SSD when a computer gets slow. <Link href="/repairs/ssd-ram-upgrade-toronto">How upgrades work</Link></li>
            <li><b>New computers set up</b>Ready for the person who will use them.</li>
            <li><b>Pickup, drop-off and office visits</b>In <Link href="/repairs/house-call-repair-toronto#areas">the areas we cover</Link>.</li>
          </ul>
        </div>
        <div>
          <h2>What we leave to others</h2>
          <ul>
            <li>Wi-Fi and internet</li>
            <li>Email accounts and passwords</li>
            <li>Security monitoring</li>
            <li>Help by remote control</li>
          </ul>
          <p className="bp-note">We stick to what we know best, the computers themselves. That&apos;s also why a plan from us is simple to read.</p>
        </div>
      </section>
    </BusinessPage>
  );
}
