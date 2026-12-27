// The three ways to get a repair, and the list of areas covered.
import Link from "next/link";
import { HOUSE_CALLS, SENIORS, SERVICE_AREAS } from "../data/service-areas";

const WAYS: [string, string][] = [
  ["We come to you", "A house call at your home or office. Ask for a quote first."],
  ["We pick it up", "We collect your device, fix it and bring it back."],
  ["You drop it off", "In East York, at a time that suits you."],
];

export function RepairWays({ link = true }: { link?: boolean }) {
  return (
    <section className="shell rp-ways" aria-label="Ways to get your repair">
      <ul>{WAYS.map(([t, d]) => <li key={t}><h2>{t}</h2><p>{d}</p></li>)}</ul>
      {link && <Link href={HOUSE_CALLS}>House calls and pick-up →</Link>}
    </section>
  );
}

export function SeniorsBand() {
  return (
    <section className="shell rp-seniors" aria-label="House calls for seniors">
      <div>
        <div>
          <h2>House calls <em className="it">for seniors.</em></h2>
          <p>Internet and Wi-Fi problems, a hardware check, or help with a computer or phone, at home.</p>
        </div>
        <Link className="mbtn c" href={SENIORS}>See house calls for seniors →</Link>
      </div>
    </section>
  );
}

export function AreaList() {
  return (
    <section className="shell rp-areas" id="areas">
      <div className="kick"><span>Where we go</span><span>Etobicoke to Scarborough, up to Vaughan and Markham</span></div>
      <dl>{SERVICE_AREAS.map((a) => <div key={a.name}><dt>{a.name}</dt><dd>{a.places.join(", ")}</dd></div>)}</dl>
      <p className="mag-note">Not on the list? Ask us. We may still be able to help.</p>
    </section>
  );
}
