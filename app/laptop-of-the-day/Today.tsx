"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { addToCart } from "../lib/cart";
import { earlier, laptopMedia, pick, useToday } from "../lib/daily";
import { grade, money, photo, productHref } from "../lib/shop";
import { useLiveShop } from "../lib/useLiveShop";
import { cartLineFor } from "../shop/ProductCard";
import WhatsAppFollow from "../components/WhatsAppFollow";
import Tile from "../home/Tile";
// @ts-ignore plain JS module shared with the scripts
import { story } from "../../shop/daily.mjs";

export default function Today({ builtOn }: { builtOn: string }) {
  const { items } = useLiveShop();
  const day = useToday(builtOn);
  const [added, setAdded] = useState("");
  const p = pick(day, items);
  if (!p) return <section className="shell lod"><div><h1>Laptop of the day</h1><p className="lod-why">We&apos;re picking the next one. Have a look at the shop in the meantime.</p><Link className="tg-btn" href="/shop">See the shop</Link></div></section>;
  const t = story(p) as { hook: string; hook2: string; why: string; facts: string[] };
  const g = grade(p.condition), img = photo(p), m = laptopMedia[p.sku], before = earlier(day, items);
  const date = new Date(`${day}T12:00:00Z`).toLocaleDateString("en-CA", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
  return (
    <>
      <section className="shell lod">
        <div>
          <h1>Laptop of the day</h1>
          <p className="lod-date">{date}</p>
          <h2>{p.name}</h2>
          <p className="lod-why"><b>{t.hook} {t.hook2}</b> {t.why}</p>
          <ul className="lod-facts">{t.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          <p className="lod-price"><strong>{money(p.price)}</strong><span className={`tg-chip ${g.tone}`}>{g.label}</span></p>
          <div className="acts">
            <button type="button" className="tg-btn" onClick={() => { addToCart(cartLineFor(p), 1, p.stock); setAdded(p.sku); }}>{added === p.sku ? "Added to cart" : "Add to cart"}</button>
            <Link className="tg-btn line" href={productHref(p)}>See all details</Link>
          </div>
          <p className="lod-note">Free pickup in Toronto, or tracked shipping across Canada. 15-day warranty.{p.photoNote ? " The picture shows a similar one; ask us for photos of this exact laptop." : ""}</p>
        </div>
        <Link href={productHref(p)} className={img.float ? "lod-pic" : "lod-pic box"} tabIndex={-1} aria-hidden="true">
          <Image src={img.src} width={900} height={760} alt="" priority sizes="(max-width:900px) 88vw, 600px" />
        </Link>
      </section>
      <section className="shell home-sec lod-two">
        <div>
          <h2>We do <em>the hard part.</em></h2>
          <p>Every day we pick one laptop from our shelf that is worth a closer look. We went looking for it, checked it ourselves, and we tell you its real condition. You just open it and go.</p>
          <p>Not the one for you? <Link href="/find">Answer three quick questions</Link> and we&apos;ll show you what fits, or call us at <a href="tel:+14372376895">(437) 237-6895</a>.</p>
          <WhatsAppFollow />
        </div>
        {m?.video && <video key={m.video} controls playsInline muted preload="none" poster={m.thumb} width={1080} height={1920} aria-label={`${p.name}, a short video`}><source src={m.video} type="video/mp4" /></video>}
      </section>
      {before.length > 0 && <section className="shell home-sec"><div className="gtop"><h2>Earlier this week</h2><Link className="tlink" href="/used">See all used laptops</Link></div><div className="need-row">{before.map((i) => <Tile key={i.id} p={i} />)}</div></section>}
    </>
  );
}
