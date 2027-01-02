import Link from "next/link";
import BusinessPage, { businessMetadata, type BusinessCopy } from "../../components/BusinessPage";
import { HOUSE_CALLS, areaServed } from "../../data/service-areas";

const copy: BusinessCopy = {
  path: "/repairs/schools-and-clinics-toronto",
  crumb: "Schools and clinics",
  parent: { href: "/repairs", name: "Repairs" },
  title: "Laptop & Tablet Repair for Private Schools and Clinics, Toronto | Toronto Gadgets",
  shareTitle: "Laptop and tablet repair for schools and clinics",
  description: "Laptop, tablet and desktop repair for private schools and clinics in Toronto and the GTA. Send one list, get a price for each device first. Pickup, drop-off or we come to you.",
  h1: <>Repairs for private schools <em className="it">and clinics.</em></>,
  dek: "Cracked screens, missing keys, a front desk computer that won't start. We know you can't stop the day for it. Send us one list, get a price for each device, and we'll pick them up or come to you.",
  cta: "Send your repair list",
  second: { href: "/quote?type=university", label: "Need spares? Get a quote" },
  art: [{ src: "/repairs/macbook.webp", width: 720, height: 416 }, { src: "/tg-cut/tablet.webp", width: 720, height: 720 }],
  say: ["6 cracked screens this term.", "We'll pick them up."],
  form: {
    topic: "School or clinic repairs",
    heading: "What needs fixing?",
    picks: [
      { label: "Who is it for?", options: ["Private school", "Clinic", "Daycare or tutoring", "Something else"] },
      { label: "How many devices?", options: ["1 or 2", "3 to 10", "11 to 30", "More than 30"] },
      { label: "What kind?", options: ["Windows laptops", "MacBooks", "iPads or tablets", "Desktops", "Phones"], many: true },
      { label: "How should we get them?", options: ["Please pick up", "Come to us", "We'll drop off"] },
    ],
    askLabel: "What's wrong with them? (optional)",
    askHint: "4 Lenovo laptops with cracked screens, 1 iPad that won't charge. You can paste rows from a spreadsheet. Please leave out names of students or patients.",
    org: "Your name and school or clinic",
    done: "We'll go through your list.",
  },
  hello: "Hi Toronto Gadgets, our school or clinic has devices to repair: ",
  mailSubject: "School or clinic repairs",
  mailHint: "Attach your device list",
  place: "We come to you across Toronto and the GTA",
  steps: [
    ["Send one list", "The models, how many, and what's wrong. Pictures help, but leave out names of students or patients."],
    ["Get a price for each", "You see what each device costs to fix, and which ones aren't worth fixing."],
    ["Pickup, drop-off or a visit", "We agree on a day that works around classes or patients."],
    ["Back and working", "We test each device before we call it done."],
  ],
  faq: [
    ["What do you repair?", "Laptops, MacBooks, iPads and other tablets, desktops, iMacs and phones: screens, keyboards, batteries, charging, drives, and computers that won't start. Something else? Ask us, and we'll tell you if we can."],
    ["Do you repair medical equipment?", "No. Only computers, tablets and phones. Please call the maker for anything you use to examine or treat a patient."],
    ["What about patient or student information?", "Take it off the device first if you can, or take the drive out and keep it. Most screen, keyboard and battery repairs don't need your password. If a repair does need us to sign in or touch the drive, we ask you first."],
    ["Our rules need a signed agreement before you touch a device.", "Send it to us before pickup. We'll read it and tell you if we can sign it. Please wait for our answer before you hand anything over."],
    ["How long will it take?", "It depends on the repair and the part. We tell you the timing together with the price, before any work starts."],
    ["Is it worth fixing?", "Not always. If a repair costs too much for an older laptop, we'll say so, and you can compare it with a tested used one."],
    ["Can we pay by invoice?", "Ask us when you send the list. We'll put the payment terms in your quote."],
    ["Are you authorized by Apple or other brands?", "No, we're an independent repair shop. If a device is still under the maker's warranty, check with them first."],
    ["Do you fix Wi-Fi, networks or software accounts?", "No. We repair, upgrade and set up the devices themselves."],
  ],
  note: "Toronto Gadgets is an independent repair and resale business, not affiliated with or authorized by Apple, Lenovo, Dell, HP or the other brands we repair.",
  service: { name: "Laptop and tablet repair for private schools and clinics", type: "Computer and tablet repair", audience: "Private schools and clinics", areaServed },
  doors: [
    { href: "/office-computer-care", h: "Want it looked after monthly?", p: "Checks, repairs and setup in one written plan.", cta: "See office care", art: { src: "/tg-cut/hub.webp", width: 720, height: 683 } },
    { href: "/sell-laptops-toronto", h: "Too old to fix?", p: "We buy old computers, wipe the drives and give you a certificate.", cta: "Send your list", art: { src: "/tg-cut/p53.webp", width: 592, height: 458 } },
  ],
};

export const metadata = businessMetadata(copy);

export default function SchoolsClinicsPage() {
  return (
    <BusinessPage copy={copy}>
      <section className="shell bp-split" aria-label="How we help">
        <div>
          <h2>For private schools</h2>
          <ul>
            <li><b>Screens, hinges and keys</b>The usual damage from backpacks and desks. <Link href="/repairs/laptop-repair-toronto">Laptop repair</Link></li>
            <li><b>Batteries and charging</b>For laptops that don&apos;t last a lesson, and ports that got loose.</li>
            <li><b>Classroom iPads</b>Cracked glass, batteries and charging. <Link href="/repairs/ipad-repair-toronto">iPad repair</Link></li>
            <li><b>One list, one visit</b>Save them up and we&apos;ll collect them together.</li>
          </ul>
        </div>
        <div>
          <h2>For clinics</h2>
          <ul>
            <li><b>The front desk computer</b>No power, no picture, or just very slow. <Link href="/repairs/business-desktop-repair-toronto">Business desktop repair</Link></li>
            <li><b>Laptops and tablets for staff</b>Screens, batteries and keyboards.</li>
            <li><b>More memory or a new SSD</b>Often enough to make a slow computer useful again. <Link href="/repairs/ssd-ram-upgrade-toronto">Upgrades</Link></li>
            <li><b>A day that suits you</b>We can <Link href={HOUSE_CALLS}>come to the clinic</Link>, so the computer doesn&apos;t have to leave if it can be fixed there.</li>
          </ul>
        </div>
      </section>
    </BusinessPage>
  );
}
