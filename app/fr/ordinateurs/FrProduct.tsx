"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { addToCart } from "../../lib/cart";
import { grade, photo, type ShopItem } from "../../lib/shop";
import { useLiveShop } from "../../lib/useLiveShop";
import { cartLineFor } from "../../shop/ProductCard";
import Icon from "../../components/Icon";
import { frMoney } from "../money";
import { frUpgrade } from "../../cart/fr";
import UpgradePicker, { type Upgrade } from "../../shop/UpgradePicker";
// @ts-ignore plain JS module shared with the Worker (what Square charges)
import { pickUpgrades } from "../../../shop/upgrades.mjs";
import FrList from "./FrList";
// @ts-ignore plain JS module shared with the build scripts
import { frCondition, frFacts, frKind, frName, frNote, frSpecs, frTitle, frUse } from "../../../shop/french.mjs";
// @ts-ignore plain JS module shared with the build scripts
import { galleryOf } from "../../../shop/sku-gallery.mjs";
// @ts-ignore plain JS module shared with the Worker
import { CLASSES, TRANSIT, shipClass } from "../../../shop/shipping.mjs";
const days = (zone: string) => (TRANSIT as Record<string, number[]>)[zone].join(" à ");
const TESTS = ["Démarrage", "Écran", "Clavier et pavé tactile", "État de la batterie", "Ports et recharge", "Wi-Fi et Bluetooth", "Haut-parleurs et micro", "Nettoyage et réinitialisation"];
export default function FrProduct({ initial, ids }: { initial: ShopItem; ids: string[] }) {
  const { items } = useLiveShop();
  const p = items.find((i) => i.id === initial.id) || initial;
  const [added, setAdded] = useState(false);
  const [wanted, setWanted] = useState<string[]>([]);
  const ups: { list: Upgrade[]; price: number } = pickUpgrades(p, wanted);
  const [shot, setShot] = useState(0);
  const gallery: string[] = galleryOf(p.sku);
  const img = shot > 0 && gallery[shot] ? { ...photo(p), src: gallery[shot], float: true } : photo(p);
  const c: { label: string; text: string; tested: boolean } = frCondition(p.condition);
  const g = grade(p.condition);
  const facts = frFacts(p) as [string, string][];
  const rates = CLASSES[shipClass(p.category) as keyof typeof CLASSES].rates;
  const add = () => { addToCart({ ...cartLineFor(p), upgrades: ups.list.map((u) => u.key) }, 1, p.stock); setAdded(true); };
  return (
    <div className="shell tg-pdp-wrap">
      <nav className="breadcrumbs" aria-label="Fil d’Ariane"><Link href="/fr/ordinateurs">Ordinateurs portables</Link><span>/</span><span>{frName(p.name)}</span></nav>
      <section className="tg-pdp">
        <div className="gal">
          <div className={`main ${img.float ? "fl" : img.placeholder ? "ph" : img.cover ? "cv" : "bl"} pc`}>
            {img.src.startsWith("/") ? <Image src={img.src} width={1200} height={1000} alt={frTitle(p)} priority sizes="(max-width:860px) 100vw, 55vw" /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={img.src} alt={frTitle(p)} />}
            <span className={`tg-chip ${g.tone} big`}>{c.label}</span>
          </div>
          {gallery.length > 1 && <div className="shots" role="group" aria-label="Photos">{gallery.map((src, i) => <button key={src} type="button" className={i === shot ? "on" : ""} aria-pressed={i === shot} aria-label={`Photo ${i + 1} de ${gallery.length}`} onClick={() => setShot(i)}><Image src={src} width={128} height={96} alt="" sizes="96px" /></button>)}</div>}
          <p className="pn"><Icon name="check" size={15} />{img.placeholder ? "Photo à venir." : frNote(p) || "La photo montre le modèle."} <a href={`mailto:info@torontogadgets.com?subject=${encodeURIComponent(`Photos : ${p.name}`)}`}>Écrivez-nous</a> pour de vraies photos de cet appareil.</p>
        </div>
        <div className="info">
          <p className="eb">{frKind(p)} · {p.sku}</p>
          <h1>{frName(p.name)}</h1>
          <p className="blurb">{frUse(p)}</p>
          <p className="sp">{frSpecs(p).join(" · ")}</p>
          <div className="price"><b aria-live="polite">{frMoney(p.price + ups.price)}</b><span>{ups.price ? `plus taxes, avec ${ups.list.map((u) => frUpgrade(u.label)).join(" et ")}` : "plus taxes"}</span></div>
          {p.stock > 0 && <UpgradePicker p={p} lang="fr" chosen={wanted} onChange={(k) => { setWanted(k); setAdded(false); }} />}
          {p.stock ? (<>
            <div className="buy"><button type="button" className={added ? "tg-btn added" : "tg-btn"} onClick={add}>{added ? <><Icon name="check" size={18} /> Ajouté au panier</> : "Ajouter au panier"}</button></div>
            {added && <Link className="tg-btn ghost full" href="/fr/panier">Voir le panier et payer →</Link>}
            <p className="stk"><span className="tg-dot" />En stock à Toronto. Livraison avec suivi ou ramassage gratuit. Garantie de 15 jours.</p>
          </>) : (<>
            <p className="stk out">Vendu</p>
            <a className="tg-btn ghost full" href={`https://wa.me/14372376895?text=${encodeURIComponent(`Bonjour, je cherche un ${p.name}.`)}`} target="_blank" rel="noopener noreferrer">Demandez-nous d’en trouver un →</a>
          </>)}
          <p className="biz">Clavier : demandez-nous la disposition (anglais ou français) avant d’acheter. <Link href={`/shop/${p.slug}`} hrefLang="en">Voir cette page en anglais</Link></p>
        </div>
      </section>
      {facts.length > 0 && <dl className={`pdp-tiles n${facts.length}`} aria-label="Caractéristiques">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><b>{v}</b></dd></div>)}</dl>}
      <section className="pdp-know">
        <div className="meter">
          <div className="mt"><span>État</span><b className={g.tone}>{c.label}</b></div>
          <div className="bars" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= g.level ? `on ${g.tone}` : ""} />)}</div>
          <p>{c.text}</p>
        </div>
        <div className="perks">
          <div><Icon name="truck" size={22} /><span><b>Postes Canada, avec suivi</b>{frMoney(rates.near)} au Québec et en Ontario, {frMoney(rates.far)} dans les autres provinces, {frMoney(rates.north)} au Yukon et aux T.N.-O., {frMoney(rates.nunavut)} au Nunavut, plus taxes. Une signature peut être demandée. Expédié de Toronto, habituellement en 1 jour ouvrable, puis {days("near")} jours ouvrables vers le Québec et l’Ontario, {days("far")} vers les autres provinces.</span></div>
          <div><Icon name="pin" size={22} /><span><b>Ramassage gratuit à Toronto</b>Sur rendez-vous</span></div>
          <div><Icon name="shield" size={22} /><span><b>Garantie de 15 jours</b>Réparation, remplacement ou remboursement en cas de défaut majeur. <Link href="/fr/garantie">Voir les détails</Link></span></div>
          <div><Icon name="card" size={22} /><span><b>Paiement sécurisé par Square</b>Carte, Apple Pay ou Google Pay</span></div>
        </div>
      </section>
      <section className="tg-more"><div>
        <h2>{c.tested ? "Ce que nous avons testé" : "Ce que vous recevez"}</h2>
        <p>{c.tested ? "Nous faisons le plus difficile pour que vous n’ayez pas à deviner. Cet appareil a été vérifié à la main." : "Un appareil vérifié par nous avant l’expédition, avec notre garantie de 15 jours."}</p>
        {c.tested && <ul className="checks">{TESTS.map((t) => <li key={t}><Icon name="check" size={16} />{t}</li>)}</ul>}
        <p>Cette garantie est la nôtre, pas celle du fabricant. La garantie du fabricant n’est ni incluse ni assurée.</p>
      </div></section>
      <h2 className="related-title">Vous aimerez peut-être aussi</h2>
      <FrList ids={ids.filter((id) => id !== p.id)} limit={4} />
    </div>
  );
}
