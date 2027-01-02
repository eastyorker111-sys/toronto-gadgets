"use client";
// Live picks for each type of work, then every powerful laptop in stock. Prices switch to live ones on load.
import Link from "next/link";
import { money, productHref, type ShopItem } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
import { Card, type Fit } from "../software/SoftwareStock";
// @ts-ignore plain JS module shared with the tests
import { programBySlug } from "../../shop/software.mjs";
// @ts-ignore plain JS module shared with the tests
import { facts } from "../../shop/requirements.mjs";
// @ts-ignore plain JS module shared with the tests
import { JOBS, jobPicks, powerList } from "../../shop/work-laptops.mjs";

type Job = { key: string; title: string; say: string; programs: string[] };
type Facts = { cpu: string; ram: number | null; gpu: string; vram: number | null; vramOrMore: boolean; card: string };

/** "T1200, 4 GB", or "Ask us" when the listing doesn't name the card. */
function graphics(f: Facts) {
  if (f.card === "none") return "In the processor";
  if (f.card === "maybe") return "Ask us";
  if (f.vram === null) return `${f.gpu}, ask us the size`;
  return `${f.gpu.replace(/\s*\d+ ?GB$/i, "")}, ${f.vram} GB${f.vramOrMore ? " or more" : ""}`;
}

export default function WorkPicks() {
  const { items } = useLiveShop();
  const all = powerList(items) as ShopItem[];
  return (
    <>
      {(JOBS as Job[]).map((job) => {
        const { picks } = jobPicks(items, job) as { picks: (Fit & { label: string })[] };
        return (
          <section key={job.key} id={job.key} className="shell sw-group pw-job">
            <h2>{job.title}</h2>
            <p className="sw-note">{job.say}</p>
            {picks.length > 0
              ? <ul className="sw-grid">{picks.map((p) => <Card key={p.item.id} fit={p} label={p.label} />)}</ul>
              : <p className="us-empty">Nothing here fits today. <Link href="/request?kind=laptop">Tell us what you need</Link> and we&apos;ll look for it.</p>}
            <div className="us-links">{job.programs.map((slug) => <Link key={slug} href={`/software/${slug}`}>Laptops for {programBySlug(slug)!.name}</Link>)}</div>
          </section>
        );
      })}
      <section className="shell mg-specs mg-vs" id="all">
        <h2>All our powerful laptops, strongest first</h2>
        <p className="sw-note pw-how">We sort by graphics memory, then memory, then processor. Every laptop here has a graphics card or at least 32 GB of memory.</p>
        <div className="gd-table">
          <table>
            <thead><tr><th scope="col">Laptop</th><th scope="col">Processor</th><th scope="col">Memory</th><th scope="col">Graphics</th><th scope="col">Price</th></tr></thead>
            <tbody>{all.map((i) => {
              const f = facts(i) as Facts;
              return (
                <tr key={i.id}><th scope="row"><Link href={productHref(i)}>{i.name}</Link></th><td data-l="Processor">{f.cpu || "Ask us"}</td><td data-l="Memory">{f.ram} GB</td><td data-l="Graphics">{graphics(f)}</td><td data-l="Price">{money(i.price)}</td></tr>
              );
            })}</tbody>
          </table>
        </div>
      </section>
    </>
  );
}
