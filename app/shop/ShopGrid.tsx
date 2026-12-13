"use client";
import { useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import { useLiveShop } from "../lib/useLiveShop";
import Icon from "../components/Icon";
const SORTS = { featured: "Featured", low: "Price: low to high", high: "Price: high to low" } as const;
const CONDITIONS = ["All conditions", "New & open box", "Tested & used"] as const;
export default function ShopGrid({ categories }: { categories: string[] }) {
  const { items } = useLiveShop();
  const [cat, setCat] = useState("All");
  const [cond, setCond] = useState<(typeof CONDITIONS)[number]>("All conditions");
  const [sort, setSort] = useState<keyof typeof SORTS>("featured");
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const list = items.filter((p) =>
      (cat === "All" || p.category === cat) &&
      (cond === "All conditions" || (cond === "Tested & used" ? p.condition.startsWith("Tested") : !p.condition.startsWith("Tested"))) &&
      words.every((w) => `${p.name} ${p.specs.join(" ")} ${p.category}`.toLowerCase().includes(w)));
    const inStockFirst = (a: typeof list[0], b: typeof list[0]) => Number(!a.stock) - Number(!b.stock);
    if (sort === "low") return list.sort((a, b) => inStockFirst(a, b) || a.price - b.price);
    if (sort === "high") return list.sort((a, b) => inStockFirst(a, b) || b.price - a.price);
    return list.sort(inStockFirst);
  }, [items, cat, cond, sort, q]);
  return (
    <>
      <div className="shell shop-filters" role="group" aria-label="Category">
        {["All", ...categories].map((c) => (
          <button key={c} type="button" className={c === cat ? "on" : ""} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="shell shop-toolbar">
        <label className="shop-search"><Icon name="search" size={16} /><input type="search" placeholder="Search models, e.g. ThinkPad i7" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the shop" /></label>
        <div className="shop-selects">
          <span aria-live="polite">{shown.length} {shown.length === 1 ? "product" : "products"}</span>
          <select value={cond} onChange={(e) => setCond(e.target.value as typeof cond)} aria-label="Condition">{CONDITIONS.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} aria-label="Sort">{Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </div>
      </div>
      <section className="shell product-grid" aria-label="Products">
        {shown.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} />)}
        {!shown.length && <p className="shop-empty">Nothing matches yet. <a href="/contact?mode=custom">Tell us what you need</a> and we’ll source it.</p>}
      </section>
    </>
  );
}
