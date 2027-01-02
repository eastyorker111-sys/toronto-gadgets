"use client";
import { money, type ShopItem } from "../lib/shop";
// @ts-ignore plain JS module shared with the Worker (what Square charges)
import { fitOf, upgradesFor } from "../../shop/upgrades.mjs";
// @ts-ignore plain JS module shared with the tests
import { readSpecs, sizeLabel } from "../../shop/specs.mjs";
import { frMoney } from "../fr/money";
import { frUpgrade } from "../cart/fr";
import "./upgrades.css";
export type Upgrade = { key: string; kind: "ram" | "ssd"; size: number; from: number; label: string; price: number };
/** Memory and storage choices. Shows nothing when this computer has no upgrade on sale. */
export default function UpgradePicker({ p, chosen, onChange, lang }: { p: ShopItem; chosen: string[]; onChange: (keys: string[]) => void; lang?: "fr" }) {
  const offer: { ram: Upgrade[]; ssd: Upgrade[] } = upgradesFor(p);
  if (!offer.ram.length && !offer.ssd.length) return null;
  const s = readSpecs(p), fr = lang === "fr";
  const say = (l: string) => (fr ? frUpgrade(l) : l), cash = fr ? frMoney : money;
  const group = (kind: "ram" | "ssd", title: string, now: string) => {
    const list = offer[kind];
    if (!list.length) return null;
    const rest = chosen.filter((k) => !list.some((u) => u.key === k));
    const on = list.find((u) => chosen.includes(u.key));
    return (
      <fieldset className="upg">
        <legend>{title}</legend>
        <div>
          <label className={on ? "" : "on"}><input type="radio" name={`upg-${kind}`} checked={!on} onChange={() => onChange(rest)} /><b>{now}</b><span>{fr ? "Inclus" : "Included"}</span></label>
          {list.map((u) => (
            <label key={u.key} className={on === u ? "on" : ""}><input type="radio" name={`upg-${kind}`} checked={on === u} onChange={() => onChange([...rest, u.key])} /><b>{say(u.label.replace(" memory", ""))}</b><span>+{cash(u.price)}</span></label>
          ))}
        </div>
      </fieldset>
    );
  };
  const picked = [...offer.ram, ...offer.ssd].filter((u) => chosen.includes(u.key));
  return (
    <div className="upgs">
      {group("ram", fr ? "Choisissez la mémoire" : "Choose your memory", say(`${s.ram} GB`))}
      {group("ssd", fr ? "Choisissez le stockage" : "Choose your storage", say(`${sizeLabel(s.storage)} SSD`))}
      <p className="upg-note" aria-live="polite">
        {picked.length > 0
          ? fr ? "Nous l’installons et le testons avant l’expédition, alors prévoyez un peu plus de temps. Notre garantie de 15 jours le couvre aussi." : "We fit it and test it before your laptop goes out, so allow a little extra time. Our 15-day warranty covers it too."
          : fitOf(p)?.ram.kind === "soldered" ? fr ? `Les ${s.ram} Go de mémoire sont intégrés et ne peuvent pas être changés.` : `The ${s.ram} GB of memory is built in and can’t be changed.` : ""}
      </p>
    </div>
  );
}
