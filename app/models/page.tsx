import type { Metadata } from "next";
import Link from "next/link";
import { shopItems } from "../lib/shop";
import { MODEL_GUIDES } from "../data/model-guides";
import "../magazine.css";
import "../blog/guides.css";
import "../used/used.css";
import "./models.css";

export const metadata: Metadata = {
  title: { absolute: "Laptop model guides: max RAM, SSD slots and chargers | Toronto Gadgets" },
  description: "Max RAM, SSD slots, charger and battery for ThinkPad, Dell Latitude, Precision and Surface models, checked against the makers' spec sheets. Upgrades and repairs in Toronto.",
  alternates: { canonical: "https://torontogadgets.com/models" },
};

const BRANDS = ["Lenovo", "Dell", "Microsoft"] as const;
export default function ModelsIndex() {
  return (
    <div className="mag gd used mg">
      <header className="shell us-index-head">
        <nav className="gd-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/repairs">Repairs</Link></nav>
        <h1>Model guides</h1>
        <p className="gd-dek">Max RAM, SSD slots, charger and battery for the laptops we sell and repair, checked against each maker&apos;s spec sheet. Need an upgrade? Send a picture and get a price before any work starts.</p>
      </header>
      {BRANDS.map((b) => (
        <section key={b} className="shell">
          <div className="kick" style={{ marginTop: 30, marginBottom: 20 }}><span>{b}</span></div>
          <div className="us-grid mg-index-grid" style={{ paddingTop: 0, paddingBottom: 10 }}>
            {MODEL_GUIDES.filter((g) => g.brand === b).map((g) => {
              const n = shopItems.filter((i) => i.stock !== 0 && g.match.test(i.name)).length;
              return (
                <Link key={g.slug} href={`/models/${g.slug}`}>
                  <h2>{g.name}</h2>
                  <p>RAM {g.ram.replace("Up to", "up to")} · SSD {g.ssd} · {g.charger}</p>
                  <span>{n ? `${n} in stock · ` : ""}Read the guide →</span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
