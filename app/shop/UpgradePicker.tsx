"use client";
import { money, type ShopItem } from "../lib/shop";
// @ts-ignore plain JS module shared with the Worker (what Square charges)
import { fitOf, upgradesFor } from "../../shop/upgrades.mjs";
// @ts-ignore plain JS module shared with the tests
import { readSpecs, sizeLabel } from "../../shop/specs.mjs";
import "./upgrades.css";
export type Upgrade = { key: string; kind: "ram" | "ssd"; size: number; from: number; label: string; price: number };
/** Memory and storage choices. Shows nothing when this computer has no upgrade on sale. */
export default function UpgradePicker({ p, chosen, onChange }: { p: ShopItem; chosen: string[]; onChange: (keys: string[]) => void }) {
  const offer: { ram: Upgrade[]; ssd: Upgrade[] } = upgradesFor(p);
  if (!offer.ram.length && !offer.ssd.length) return null;
  const s = readSpecs(p);
  const group = (kind: "ram" | "ssd", title: string, now: string) => {
    const list = offer[kind];
    if (!list.length) return null;
    const rest = chosen.filter((k) => !list.some((u) => u.key === k));
    const on = list.find((u) => chosen.includes(u.key));
    return (
      <fieldset className="upg">
        <legend>{title}</legend>
        <div>
          <label className={on ? "" : "on"}><input type="radio" name={`upg-${kind}`} checked={!on} onChange={() => onChange(rest)} /><b>{now}</b><span>Included</span></label>
          {list.map((u) => (
            <label key={u.key} className={on === u ? "on" : ""}><input type="radio" name={`upg-${kind}`} checked={on === u} onChange={() => onChange([...rest, u.key])} /><b>{u.label.replace(" memory", "")}</b><span>+{money(u.price)}</span></label>
          ))}
        </div>
      </fieldset>
    );
  };
  const picked = [...offer.ram, ...offer.ssd].filter((u) => chosen.includes(u.key));
  return (
    <div className="upgs">
      {group("ram", "Choose your memory", `${s.ram} GB`)}
      {group("ssd", "Choose your storage", `${sizeLabel(s.storage)} SSD`)}
      <p className="upg-note" aria-live="polite">
        {picked.length > 0
          ? "We fit it and test it before your laptop goes out, so allow a little extra time. Our 15-day warranty covers it too."
          : fitOf(p)?.ram.kind === "soldered" ? `The ${s.ram} GB of memory is built in and can’t be changed.` : ""}
      </p>
    </div>
  );
}
