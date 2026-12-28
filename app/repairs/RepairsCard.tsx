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
        <p>Send a picture and get a quote. Phones, laptops, Macs, home and business desktops, upgrades and data recovery. House calls and pick-up too.</p>
        <ul>{REPAIRS.map((r) => <li key={r.key}><Link href={r.page ?? `/repairs#${r.key}`}>{r.name}</Link></li>)}</ul>
        <div className="acts">
          <Link href="/repairs#quote" className="tg-btn light">Send a picture →</Link>
          <Link href="/repairs" className="more">See all repairs</Link>
        </div>
      </div>
      <div className="rp-pair" aria-hidden="true">
        <span className="l"><RepairArt name="apple" /></span>
        <span className="p"><RepairArt name="phones" /></span>
      </div>
    </div>
  );
}
