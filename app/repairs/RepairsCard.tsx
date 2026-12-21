// The "Repairs" card on the home page.
import Link from "next/link";
import RepairArt from "./RepairArt";
import { REPAIRS } from "../data/repairs";
import "./repairs.css";

export default function RepairsCard() {
  return (
    <div className="rp-card">
      <div>
        <p className="eb">Repairs</p>
        <h2>Broken? <em className="it">We fix it.</em></h2>
        <p>Phones, laptops, Macs and desktops, plus RAM and SSD upgrades. You get a price before any work starts.</p>
        <ul>{REPAIRS.map((r) => <li key={r.key}><Link href={`/repairs#${r.key}`}>{r.name}</Link></li>)}</ul>
        <Link href="/repairs" className="tg-btn light">See repairs →</Link>
      </div>
      <div className="rp-pair" aria-hidden="true">
        <span className="l"><RepairArt name="apple" /></span>
        <span className="p"><RepairArt name="phones" /></span>
      </div>
    </div>
  );
}
