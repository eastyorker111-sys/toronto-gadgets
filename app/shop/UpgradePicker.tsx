"use client";
import { money, type ShopItem } from "../lib/shop";
// @ts-ignore plain JS module shared with the Worker (what Square charges)
import { fitOf, upgradesFor } from "../../shop/upgrades.mjs";
// @ts-ignore plain JS module shared with the tests
import { readSpecs, sizeLabel } from "../../shop/specs.mjs";
import { frMoney } from "../fr/money";
import { frUpgrade, type CartLang } from "../cart/fr";
import { zhUpgrade } from "../cart/zh";
import "./upgrades.css";
export type Upgrade = { key: string; kind: "ram" | "ssd"; size: number; from: number; label: string; price: number };
/** Memory and storage choices. Shows nothing when this computer has no upgrade on sale. */
export default function UpgradePicker({ p, chosen, onChange, lang }: { p: ShopItem; chosen: string[]; onChange: (keys: string[]) => void; lang?: CartLang }) {
  const offer: { ram: Upgrade[]; ssd: Upgrade[] } = upgradesFor(p);
  if (!offer.ram.length && !offer.ssd.length) return null;
  const s = readSpecs(p), fr = lang === "fr", zh = lang === "hans" || lang === "hant" ? lang : null;
  const word = (en: string, french: string, hans: string, hant: string) => (fr ? french : zh ? (zh === "hant" ? hant : hans) : en);
  const say = (l: string): string => (fr ? frUpgrade(l) : zh ? zhUpgrade(l, zh) : l), cash = fr ? frMoney : money;
  const group = (kind: "ram" | "ssd", title: string, now: string) => {
    const list = offer[kind];
    if (!list.length) return null;
    const rest = chosen.filter((k) => !list.some((u) => u.key === k));
    const on = list.find((u) => chosen.includes(u.key));
    return (
      <fieldset className="upg">
        <legend>{title}</legend>
        <div>
          <label className={on ? "" : "on"}><input type="radio" name={`upg-${kind}`} checked={!on} onChange={() => onChange(rest)} /><b>{now}</b><span>{word("Included", "Inclus", "已含", "已包括")}</span></label>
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
      {group("ram", word("Choose your memory", "Choisissez la mémoire", "选择内存", "選擇記憶體"), say(`${s.ram} GB`))}
      {group("ssd", word("Choose your storage", "Choisissez le stockage", "选择存储容量", "選擇儲存容量"), say(`${sizeLabel(s.storage)} SSD`))}
      <p className="upg-note" aria-live="polite">
        {picked.length > 0
          ? word("We fit it and test it before your laptop goes out, so allow a little extra time. Our 15-day warranty covers it too.", "Nous l’installons et le testons avant l’expédition, alors prévoyez un peu plus de temps. Notre garantie de 15 jours le couvre aussi.", "我们会在寄出前装好并测试，请多预留一点时间。升级部分同样有 15 天保修。", "我們會在寄出前裝好並測試，請多預留一點時間。升級部分同樣有 15 天保養。")
          : fitOf(p)?.ram.kind === "soldered" ? word(`The ${s.ram} GB of memory is built in and can’t be changed.`, `Les ${s.ram} Go de mémoire sont intégrés et ne peuvent pas être changés.`, `${s.ram} GB 内存焊在主板上，无法更换。`, `${s.ram} GB 記憶體焊在主機板上，無法更換。`) : ""}
      </p>
    </div>
  );
}
